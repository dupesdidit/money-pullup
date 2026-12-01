import { env } from 'cloudflare:workers';
import { getVenue, playableSongs, type Venue } from '@/lib/venues';
import type { PartyState } from '@/lib/party-types';

// The event authority: every phone, the Main Stage and the producer read and
// write the same show through this route, so they all see the same round,
// votes, queue and leaderboard. State lives in D1; rounds advance lazily on
// whichever request arrives first after the deadline (server time only).

type RouteContext = { params: Promise<{ slug: string }> | { slug: string } };
type Row = Record<string, unknown>;

const DEMO_FILL_TARGET = 4; // demo players fill the room up to this many people
const ACTIVE_WINDOW_MS = 120_000; // a player counts as "in the room" if seen this recently
const MAX_CANDIDATES = 8; // songs in every battle
const MAX_QUEUE = 3; // Up Next holds the 3 strongest winners; a new winner must beat the weakest
const DEFAULT_SONG_SECONDS = 210; // used until the Main Stage tells us a song's real length
const STAGE_ALIVE_MS = 30_000; // a Main Stage that checked in this recently controls when songs end
const END_GRACE_MS = 8_000;
const WINNER_REWARD = 3; // points + coins for everyone who pulled for the winner
const PICK_WIN_REWARD = 2; // points + coins when a song you put in your Next 3 wins a battle
const MAX_PICKS = 3;
// Pull is what decides a battle: a live vote is worth 3, a player's Next 3 picks
// add 3/2/1 wherever those songs show up, and coin boosts add their power.
const VOTE_PULL = 3;
const BOOSTS: Record<number, number> = { 5: 6, 15: 21, 30: 45, 50: 90 }; // coins spent -> pull power
const DEMAND_SLOTS = 4; // up to this many battle spots go to the most-picked/requested songs

/** SQL for a song's pick power: picks from players in the room, #1 = 3, #2 = 2, #3 = 1. Binds ?1 = event id, ?2 = active-since. */
const PICK_POWER = (songColumn: string) => `(SELECT COALESCE(SUM(${MAX_PICKS + 1} - pp.rank),0) FROM player_picks pp JOIN players p ON p.id=pp.player_id WHERE pp.event_id=?1 AND pp.song_id=${songColumn} AND p.is_demo=0 AND p.last_seen_at>?2)`;
const activeSince = () => Date.now() - ACTIVE_WINDOW_MS;

class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

function db() {
  if (!env.DB) throw new Error('Party database unavailable');
  return env.DB;
}

async function sha256(text: string) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function venueFrom(context: RouteContext) {
  const { slug } = await context.params;
  const venue = getVenue(slug);
  if (!venue) throw new HttpError(404, 'There is no Money Pullup show at this address.');
  return venue;
}

const eventIdFor = (venue: Venue) => `event-${venue.slug}`;

// ---------------------------------------------------------------- setup

async function ensureEvent(venue: Venue) {
  const database = db();
  const eventId = eventIdFor(venue);
  const now = Date.now();
  const songs = playableSongs(venue);
  const exists = await database.prepare(`SELECT (SELECT COUNT(*) FROM events WHERE id=?1) AS event, (SELECT COUNT(*) FROM event_songs WHERE event_id=?1) AS songs, (SELECT vote_duration_seconds FROM events WHERE id=?1) AS voteSeconds`).bind(eventId).first<{ event: number; songs: number; voteSeconds: number | null }>();
  // Keep a running show's vote timer in step with the venue settings.
  if (exists?.event && Number(exists.voteSeconds) !== venue.voteSeconds) {
    await database.batch([
      database.prepare(`UPDATE events SET vote_duration_seconds=? WHERE id=?`).bind(venue.voteSeconds, eventId),
      database.prepare(`UPDATE voting_rounds SET voting_ends_at=MIN(voting_ends_at, ?) WHERE event_id=? AND status='VOTING_OPEN'`).bind(Date.now() + venue.voteSeconds * 1000, eventId),
    ]);
  }
  if (exists?.event && Number(exists.songs) >= songs.length) return eventId;

  const statements: D1PreparedStatement[] = [
    database.prepare(`INSERT OR IGNORE INTO organizations (id,name,created_at) VALUES ('org-money-pullup','Money Pullup',?)`).bind(now),
    database.prepare(`INSERT OR IGNORE INTO events (id,organization_id,name,slug,venue,status,minimum_players,vote_duration_seconds,autopilot_enabled,clean_only,started_at,created_at) VALUES (?,'org-money-pullup',?,?,?,'LIVE',2,?,1,1,?,?)`).bind(eventId, venue.name, venue.slug, venue.kicker, venue.voteSeconds, now, now),
  ];
  songs.forEach((song, index) => {
    statements.push(database.prepare(`INSERT OR IGNORE INTO songs (id,youtube_video_id,title,artist,clean_status,created_at) VALUES (?,?,?,?,'CLEAN_APPROVED',?)`).bind(song.id, song.youtubeId, song.title, song.artist, now));
    statements.push(database.prepare(`INSERT OR IGNORE INTO event_songs (event_id,song_id,status,request_count) VALUES (?,?,?,0)`).bind(eventId, song.id, !exists?.event && index === 0 ? 'PLAYING' : 'ELIGIBLE'));
  });
  venue.demoNames.forEach((name, index) => {
    statements.push(database.prepare(`INSERT OR IGNORE INTO players (id,event_id,session_token_hash,display_name,generated_name,is_demo,score,coin_balance,joined_at,last_seen_at) VALUES (?,?,?,?,1,1,0,0,?,?)`).bind(`demo-${index + 1}-${venue.slug}`, eventId, `demo-${index + 1}-${venue.slug}`, name, now, now));
  });
  await database.batch(statements);
  return eventId;
}

// ---------------------------------------------------------------- rounds and playback

async function eventRow(eventId: string) {
  const event = await db().prepare(`SELECT status, autopilot_enabled AS autopilot, vote_duration_seconds AS voteSeconds FROM events WHERE id=?`).bind(eventId).first<{ status: string; autopilot: number; voteSeconds: number }>();
  if (!event) throw new HttpError(404, 'Show not found.');
  return event;
}

async function openRound(eventId: string) {
  return db().prepare(`SELECT id, round_number AS number, voting_ends_at AS endsAt FROM voting_rounds WHERE event_id=? AND status='VOTING_OPEN' ORDER BY round_number DESC LIMIT 1`).bind(eventId).first<{ id: string; number: number; endsAt: number }>();
}

/** The crowd's most-wanted fresh songs (Next 3 picks and requests) get the first spots, then random fresh songs, topped up with the longest-ago played songs. */
async function pickCandidates(eventId: string) {
  const database = db();
  const wanted = await database.prepare(`SELECT es.song_id AS id, (es.request_count + ${PICK_POWER('es.song_id')}) AS demand FROM event_songs es
    WHERE es.event_id=?1 AND es.status='ELIGIBLE' AND (es.request_count + ${PICK_POWER('es.song_id')})>0 ORDER BY demand DESC, RANDOM() LIMIT ?3`).bind(eventId, activeSince(), DEMAND_SLOTS).all<{ id: string }>();
  const ids = wanted.results.map(row => row.id);
  const fresh = await database.prepare(`SELECT song_id AS id FROM event_songs WHERE event_id=? AND status='ELIGIBLE' ORDER BY RANDOM() LIMIT ?`).bind(eventId, MAX_CANDIDATES + DEMAND_SLOTS).all<{ id: string }>();
  for (const row of fresh.results) if (ids.length < MAX_CANDIDATES && !ids.includes(row.id)) ids.push(row.id);
  if (ids.length < MAX_CANDIDATES) {
    const replays = await database.prepare(`SELECT song_id AS id FROM event_songs WHERE event_id=? AND status IN ('PLAYED','SKIPPED') ORDER BY COALESCE(played_at,0) ASC LIMIT ?`).bind(eventId, MAX_CANDIDATES - ids.length).all<{ id: string }>();
    ids.push(...replays.results.map(row => row.id));
  }
  return ids;
}

async function createRound(eventId: string, number: number, voteSeconds: number) {
  const database = db();
  const candidates = await pickCandidates(eventId);
  if (!candidates.length) return;
  const id = `${eventId}-round-${number}`;
  const now = Date.now();
  await database.batch([
    database.prepare(`INSERT OR IGNORE INTO voting_rounds (id,event_id,round_number,status,started_at,voting_ends_at) VALUES (?,?,?,'VOTING_OPEN',?,?)`).bind(id, eventId, number, now, now + voteSeconds * 1000),
    ...candidates.map((songId, index) => database.prepare(`INSERT OR IGNORE INTO round_songs (round_id,song_id,display_order) VALUES (?,?,?)`).bind(id, songId, index)),
  ]);
}

/** Every song in a battle with its live votes, pick power, boost power and total pull, strongest first. Binds ?1 = event id, ?2 = active-since, ?3 = round id. */
const BATTLE_SQL = `SELECT s.id, s.title, s.artist, s.youtube_video_id AS youtubeId, rs.display_order AS displayOrder,
    (SELECT COUNT(*) FROM votes v WHERE v.round_id=rs.round_id AND v.song_id=rs.song_id) AS votes,
    ${PICK_POWER('rs.song_id')} AS pickPower,
    (SELECT COALESCE(SUM(b.boost_power),0) FROM song_boosts b WHERE b.round_id=rs.round_id AND b.song_id=rs.song_id) AS boostPower
  FROM round_songs rs JOIN songs s ON s.id=rs.song_id WHERE rs.round_id=?3
  ORDER BY (votes * ${VOTE_PULL} + pickPower + boostPower) DESC, rs.display_order ASC`;

async function tally(eventId: string, roundId: string) {
  return db().prepare(BATTLE_SQL).bind(eventId, activeSince(), roundId).all<{ id: string; votes: number; pickPower: number; boostPower: number }>();
}

/** Close the gaps in everyone's Next 3 after picks are removed, so ranks stay 1, 2, 3. */
const compactPicks = (eventId: string) => db().prepare(`UPDATE player_picks SET rank=(SELECT COUNT(*) FROM player_picks p2 WHERE p2.event_id=player_picks.event_id AND p2.player_id=player_picks.player_id AND p2.rank<=player_picks.rank) WHERE event_id=?`).bind(eventId);

/** If nothing is playing, start the next queued winner. */
async function promoteNext(eventId: string) {
  await db().prepare(`UPDATE event_songs SET status='PLAYING', started_at=?2, queue_pull=0
    WHERE event_id=?1 AND song_id=(SELECT song_id FROM event_songs WHERE event_id=?1 AND status='QUEUED' ORDER BY queue_pull DESC, play_order LIMIT 1)
      AND NOT EXISTS (SELECT 1 FROM event_songs WHERE event_id=?1 AND status='PLAYING')`).bind(eventId, Date.now()).run();
}

/** Up Next keeps only its strongest songs; anything beyond MAX_QUEUE goes back into the pool to be voted on again. */
const trimQueue = (eventId: string) => db().prepare(`UPDATE event_songs SET status='ELIGIBLE', queue_pull=0, play_order=NULL
  WHERE event_id=?1 AND status='QUEUED' AND song_id NOT IN (SELECT song_id FROM event_songs WHERE event_id=?1 AND status='QUEUED' ORDER BY queue_pull DESC, play_order LIMIT ?2)`).bind(eventId, MAX_QUEUE);

/** Auto mode: with no Main Stage checking in, the server lets each song play its full length, then moves on. */
async function autoFinish(eventId: string) {
  const row = await db().prepare(`SELECT es.song_id AS id, es.started_at AS startedAt, s.duration_seconds AS duration, e.stage_seen_at AS stageSeen, e.status, e.autopilot_enabled AS autopilot
    FROM event_songs es JOIN songs s ON s.id=es.song_id JOIN events e ON e.id=es.event_id WHERE es.event_id=? AND es.status='PLAYING'`).bind(eventId).first<{ id: string; startedAt: number | null; duration: number | null; stageSeen: number | null; status: string; autopilot: number }>();
  if (!row) return;
  const now = Date.now();
  if (!row.startedAt) { await db().prepare(`UPDATE event_songs SET started_at=? WHERE event_id=? AND song_id=?`).bind(now, eventId, row.id).run(); return; }
  if (row.status === 'ENDED' || !row.autopilot) return;
  const stageAlive = row.stageSeen && now - Number(row.stageSeen) < STAGE_ALIVE_MS;
  if (stageAlive) return; // the Main Stage plays the whole song and tells us when it ends
  if (now > Number(row.startedAt) + Number(row.duration || DEFAULT_SONG_SECONDS) * 1000 + END_GRACE_MS) await finishSong(eventId, row.id, 'PLAYED');
}

/** Close the open round once its deadline passes, queue the winner, reward its pullers and open the next round. */
async function advance(eventId: string) {
  const database = db();
  const event = await eventRow(eventId);
  let round = await openRound(eventId);
  if (event.status === 'ENDED') return round;
  if (!round) {
    await trimQueue(eventId).run(); // a stuffed Up Next leaves nothing to vote on; free the extra songs
    const last = await database.prepare(`SELECT COALESCE(MAX(round_number),0) AS n FROM voting_rounds WHERE event_id=?`).bind(eventId).first<{ n: number }>();
    await createRound(eventId, Number(last?.n ?? 0) + 1, event.voteSeconds);
    return openRound(eventId);
  }
  if (!event.autopilot || Number(round.endsAt) > Date.now()) return round;

  const results = (await tally(eventId, round.id)).results;
  const winner = results[0]?.id;
  const now = Date.now();
  if (!winner) {
    await database.prepare(`UPDATE voting_rounds SET voting_ends_at=? WHERE id=?`).bind(now + event.voteSeconds * 1000, round.id).run();
    return openRound(eventId);
  }
  // Claim the round; if another request already resolved it, just use the new one.
  const claim = await database.prepare(`UPDATE voting_rounds SET status='COMPLETE', winning_song_id=?, resolved_at=? WHERE id=? AND status='VOTING_OPEN'`).bind(winner, now, round.id).run();
  if (!claim.meta.changes) return openRound(eventId);

  const winnerPull = Number(results[0].votes) * VOTE_PULL + Number(results[0].pickPower) + Number(results[0].boostPower);
  await database.batch([
    database.prepare(`UPDATE event_songs SET status='QUEUED', queue_pull=?3, play_order=(SELECT COALESCE(MAX(play_order),0)+1 FROM event_songs WHERE event_id=?1) WHERE event_id=?1 AND song_id=?2 AND status IN ('ELIGIBLE','PLAYED','SKIPPED')`).bind(eventId, winner, winnerPull),
    trimQueue(eventId),
    database.prepare(`UPDATE players SET score=score+?3, coin_balance=coin_balance+?3 WHERE is_demo=0 AND id IN (SELECT player_id FROM votes WHERE round_id=?1 AND song_id=?2)`).bind(round.id, winner, WINNER_REWARD),
    database.prepare(`INSERT INTO coin_transactions (id,event_id,player_id,round_id,type,amount,balance_after,metadata,created_at)
      SELECT lower(hex(randomblob(16))), ?1, p.id, ?2, 'WINNER_REWARD', ?4, p.coin_balance, ?5, ?6
      FROM votes v JOIN players p ON p.id=v.player_id WHERE v.round_id=?2 AND v.song_id=?3 AND p.is_demo=0`).bind(eventId, round.id, winner, WINNER_REWARD, JSON.stringify({ songId: winner }), now),
    // Everyone who had the winner in their Next 3 called it: reward them and free that slot.
    database.prepare(`UPDATE players SET score=score+?3, coin_balance=coin_balance+?3 WHERE is_demo=0 AND id IN (SELECT player_id FROM player_picks WHERE event_id=?1 AND song_id=?2)`).bind(eventId, winner, PICK_WIN_REWARD),
    database.prepare(`INSERT INTO coin_transactions (id,event_id,player_id,round_id,type,amount,balance_after,metadata,created_at)
      SELECT lower(hex(randomblob(16))), ?1, p.id, ?2, 'WINNER_REWARD', ?4, p.coin_balance, ?5, ?6
      FROM player_picks pp JOIN players p ON p.id=pp.player_id WHERE pp.event_id=?1 AND pp.song_id=?3 AND p.is_demo=0`).bind(eventId, round.id, winner, PICK_WIN_REWARD, JSON.stringify({ songId: winner, reason: 'next-3-pick' }), now),
    database.prepare(`DELETE FROM player_picks WHERE event_id=? AND song_id=?`).bind(eventId, winner),
    compactPicks(eventId),
  ]);
  await promoteNext(eventId);
  await createRound(eventId, Number(round.number) + 1, event.voteSeconds);
  round = await openRound(eventId);
  return round;
}

/** The current song finished (or was skipped): mark it and keep the music going. */
async function finishSong(eventId: string, songId: string, outcome: 'PLAYED' | 'SKIPPED', reason?: string) {
  const database = db();
  const done = await database.prepare(`UPDATE event_songs SET status=?, played_at=?, skip_reason=?, started_at=NULL WHERE event_id=? AND song_id=? AND status='PLAYING'`).bind(outcome, Date.now(), reason ?? null, eventId, songId).run();
  if (!done.meta.changes) return; // already handled by another request
  const queued = await database.prepare(`SELECT COUNT(*) AS n FROM event_songs WHERE event_id=? AND status='QUEUED'`).bind(eventId).first<{ n: number }>();
  if (!Number(queued?.n)) {
    // Nothing queued yet: close the current battle early so its leader plays now (no dead air).
    await database.prepare(`UPDATE voting_rounds SET voting_ends_at=? WHERE event_id=? AND status='VOTING_OPEN'`).bind(Date.now() - 1, eventId).run();
    await advance(eventId);
  }
  await promoteNext(eventId);
}

/** Demo players vote so a nearly empty room still has a battle; they step aside as real people arrive. */
async function syncDemoVotes(eventId: string, roundId: string, realPlayers: number) {
  const database = db();
  const activeDemos = Math.max(0, DEMO_FILL_TARGET - realPlayers);
  const demos = await database.prepare(`SELECT id FROM players WHERE event_id=? AND is_demo=1 ORDER BY id`).bind(eventId).all<{ id: string }>();
  const candidates = await database.prepare(`SELECT song_id AS id FROM round_songs WHERE round_id=? ORDER BY display_order`).bind(roundId).all<{ id: string }>();
  if (!candidates.results.length) return 0;
  const now = Date.now();
  const statements = demos.results.map((demo, index) => index < activeDemos
    ? database.prepare(`INSERT OR IGNORE INTO votes (round_id,player_id,song_id,created_at,updated_at) VALUES (?,?,?,?,?)`).bind(roundId, demo.id, candidates.results[(index * 7 + roundId.length) % candidates.results.length].id, now, now)
    : database.prepare(`DELETE FROM votes WHERE round_id=? AND player_id=?`).bind(roundId, demo.id));
  if (statements.length) await database.batch(statements);
  return Math.min(activeDemos, demos.results.length);
}

// ---------------------------------------------------------------- state

async function playerFor(eventId: string, token: string | null) {
  if (!token) return null;
  return db().prepare(`SELECT id, display_name AS displayName, score, coin_balance AS coinBalance FROM players WHERE event_id=? AND session_token_hash=? AND is_demo=0`).bind(eventId, await sha256(token)).first<{ id: string; displayName: string; score: number; coinBalance: number }>();
}

async function getState(venue: Venue, token: string | null): Promise<PartyState> {
  const database = db();
  const eventId = await ensureEvent(venue);
  await autoFinish(eventId);
  const round = await advance(eventId);
  await promoteNext(eventId);
  const event = await eventRow(eventId);
  const me = await playerFor(eventId, token);
  if (me) await database.prepare(`UPDATE players SET last_seen_at=? WHERE id=?`).bind(Date.now(), me.id).run();

  const active = await database.prepare(`SELECT COUNT(*) AS n FROM players WHERE event_id=? AND is_demo=0 AND last_seen_at>?`).bind(eventId, Date.now() - ACTIVE_WINDOW_MS).first<{ n: number }>();
  const realPlayers = Number(active?.n ?? 0);
  const activeDemos = round && event.status !== 'ENDED' ? await syncDemoVotes(eventId, round.id, realPlayers) : 0;

  const [songs, queue, players, catalog, lastWinner, myVote, requests, myPicks] = await Promise.all([
    round ? tally(eventId, round.id) : Promise.resolve({ results: [] }),
    database.prepare(`SELECT s.id, s.title, s.artist, s.youtube_video_id AS youtubeId, es.status, es.play_order AS playOrder, es.queue_pull AS queuePull, es.started_at AS startedAt, COALESCE(s.duration_seconds, ?2) AS durationSeconds FROM event_songs es JOIN songs s ON s.id=es.song_id WHERE es.event_id=?1 AND es.status IN ('PLAYING','QUEUED') ORDER BY CASE es.status WHEN 'PLAYING' THEN 0 ELSE 1 END, es.queue_pull DESC, es.play_order`).bind(eventId, DEFAULT_SONG_SECONDS).all(),
    database.prepare(`SELECT id, display_name AS displayName, is_demo AS isDemo, score, coin_balance AS coinBalance FROM players
      WHERE event_id=?1 AND ((is_demo=0 AND last_seen_at>?2) OR id IN (SELECT id FROM players WHERE event_id=?1 AND is_demo=1 ORDER BY id LIMIT ?3))
      ORDER BY score DESC, joined_at LIMIT 20`).bind(eventId, Date.now() - ACTIVE_WINDOW_MS, activeDemos).all(),
    database.prepare(`SELECT s.id, s.title, s.artist, es.status, es.request_count AS requests,
        (SELECT COUNT(*) FROM player_picks pp WHERE pp.event_id=es.event_id AND pp.song_id=s.id) AS picks,
        EXISTS (SELECT 1 FROM song_requests r WHERE r.event_id=es.event_id AND r.song_id=s.id AND r.player_id=?2) AS requestedByMe
      FROM event_songs es JOIN songs s ON s.id=es.song_id WHERE es.event_id=?1 AND es.status!='UNAVAILABLE' ORDER BY s.title`).bind(eventId, me?.id ?? '').all<Row>(),
    database.prepare(`SELECT vr.round_number AS roundNumber, vr.resolved_at AS resolvedAt, s.id, s.title, s.artist, (SELECT es.status IN ('QUEUED','PLAYING') FROM event_songs es WHERE es.event_id=vr.event_id AND es.song_id=s.id) AS madeQueue FROM voting_rounds vr JOIN songs s ON s.id=vr.winning_song_id WHERE vr.event_id=? AND vr.status='COMPLETE' ORDER BY vr.round_number DESC LIMIT 1`).bind(eventId).first(),
    me && round ? database.prepare(`SELECT song_id AS songId FROM votes WHERE round_id=? AND player_id=?`).bind(round.id, me.id).first<{ songId: string }>() : Promise.resolve(null),
    database.prepare(`SELECT COUNT(*) AS n FROM song_requests WHERE event_id=?`).bind(eventId).first<{ n: number }>(),
    me ? database.prepare(`SELECT song_id AS id FROM player_picks WHERE event_id=? AND player_id=? ORDER BY rank`).bind(eventId, me.id).all<{ id: string }>() : Promise.resolve({ results: [] as { id: string }[] }),
  ]);

  const picks = myPicks.results.map(row => row.id);
  const roundSongs: PartyState['songs'] = (songs.results as Row[]).map(row => {
    const votes = Number(row.votes ?? 0), pickPower = Number(row.pickPower ?? 0), boostPower = Number(row.boostPower ?? 0);
    const rank = picks.indexOf(String(row.id));
    return { id: String(row.id), title: String(row.title), artist: String(row.artist), youtubeId: String(row.youtubeId), displayOrder: Number(row.displayOrder), votes, pickPower, boostPower, pull: votes * VOTE_PULL + pickPower + boostPower, myPickRank: rank >= 0 ? rank + 1 : null };
  });
  return {
    event: { id: eventId, slug: venue.slug, name: venue.name, kicker: venue.kicker, status: event.status, autopilot: Boolean(event.autopilot) },
    serverTime: Date.now(),
    round: { id: round?.id ?? '', number: Number(round?.number ?? 0), votingEndsAt: Number(round?.endsAt ?? 0), voteSeconds: event.voteSeconds },
    songs: roundSongs,
    queue: queue.results as PartyState['queue'],
    queueRules: { size: MAX_QUEUE, cutoff: (() => { const queued = (queue.results as Row[]).filter(row => row.status === 'QUEUED'); return queued.length >= MAX_QUEUE ? Math.min(...queued.map(row => Number(row.queuePull ?? 0))) : 0; })() },
    players: players.results as PartyState['players'],
    catalog: catalog.results.map(row => ({ id: String(row.id), title: String(row.title), artist: String(row.artist), status: String(row.status), requests: Number(row.requests), picks: Number(row.picks), requestedByMe: Boolean(row.requestedByMe) })),
    totals: { realPlayers, votes: roundSongs.reduce((sum, song) => sum + Number(song.votes ?? 0), 0), pull: roundSongs.reduce((sum, song) => sum + Number(song.pull ?? 0), 0), requests: Number(requests?.n ?? 0) },
    pullRules: { vote: VOTE_PULL, picks: Array.from({ length: MAX_PICKS }, (_, index) => MAX_PICKS - index), pickWinReward: PICK_WIN_REWARD, winnerReward: WINNER_REWARD },
    lastWinner: lastWinner as PartyState['lastWinner'],
    me: me ? { ...me, voteSongId: myVote?.songId ?? null, picks } : null,
  };
}

// ---------------------------------------------------------------- actions

async function keyMatches(given: string | undefined) {
  const expected = env.PRODUCER_KEY;
  if (!expected) throw new HttpError(503, 'Producer controls are not set up: add a PRODUCER_KEY secret to the host.');
  if (!given) throw new HttpError(403, 'Enter the producer key.');
  const [a, b] = await Promise.all([sha256(given), sha256(expected)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  if (diff) throw new HttpError(403, 'That producer key is not right.');
}

async function logAction(eventId: string, actionType: string, payload: unknown) {
  await db().prepare(`INSERT INTO producer_actions (id,event_id,action_type,payload,created_at) VALUES (?,?,?,?,?)`).bind(crypto.randomUUID(), eventId, actionType, JSON.stringify(payload ?? {}), Date.now()).run();
}

type Body = { action?: string; name?: string; songId?: string; songIds?: unknown; roundId?: string; amount?: number; reason?: string; key?: string };

async function requireRoundSong(roundId: string | undefined, songId: string | undefined, eventId: string) {
  const round = await advance(eventId);
  if (!round || !roundId || round.id !== roundId) throw new HttpError(409, 'That round just closed. Pick again in the new round.');
  const inRound = await db().prepare(`SELECT 1 FROM round_songs WHERE round_id=? AND song_id=?`).bind(round.id, songId ?? '').first();
  if (!inRound) throw new HttpError(400, 'That song is not in this battle.');
  return round;
}

async function audienceAction(eventId: string, token: string, body: Body) {
  const database = db();
  const tokenHash = await sha256(token);
  const now = Date.now();
  const event = await eventRow(eventId);
  if (event.status === 'ENDED') throw new HttpError(409, 'This show has ended. Thanks for pulling!');

  if (body.action === 'join') {
    const name = String(body.name ?? '').replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 28);
    if (!name) throw new HttpError(400, 'Choose a crowd name.');
    const existing = await database.prepare(`SELECT id FROM players WHERE event_id=? AND session_token_hash=?`).bind(eventId, tokenHash).first<{ id: string }>();
    if (existing) {
      await database.prepare(`UPDATE players SET display_name=?, last_seen_at=? WHERE id=?`).bind(name, now, existing.id).run();
      return;
    }
    const playerId = crypto.randomUUID();
    await database.batch([
      database.prepare(`INSERT INTO players (id,event_id,session_token_hash,display_name,generated_name,is_demo,score,coin_balance,joined_at,last_seen_at) VALUES (?,?,?,?,0,0,0,10,?,?)`).bind(playerId, eventId, tokenHash, name, now, now),
      database.prepare(`INSERT INTO coin_transactions (id,event_id,player_id,type,amount,balance_after,metadata,created_at) VALUES (?,?,?,'JOIN_BONUS',10,10,?,?)`).bind(crypto.randomUUID(), eventId, playerId, JSON.stringify({ reason: 'Welcome to the party' }), now),
    ]);
    return;
  }

  const player = await playerFor(eventId, token);
  if (!player) throw new HttpError(401, 'Join the party first.');

  if (body.action === 'vote') {
    const round = await requireRoundSong(body.roundId, body.songId, eventId);
    const prior = await database.prepare(`SELECT 1 FROM votes WHERE round_id=? AND player_id=?`).bind(round.id, player.id).first();
    const statements = [database.prepare(`INSERT INTO votes (round_id,player_id,song_id,created_at,updated_at) VALUES (?,?,?,?,?) ON CONFLICT(round_id,player_id) DO UPDATE SET song_id=excluded.song_id, updated_at=excluded.updated_at`).bind(round.id, player.id, body.songId, now, now)];
    if (!prior) {
      statements.push(database.prepare(`UPDATE players SET coin_balance=coin_balance+1, score=score+1 WHERE id=?`).bind(player.id));
      statements.push(database.prepare(`INSERT INTO coin_transactions (id,event_id,player_id,round_id,type,amount,balance_after,metadata,created_at) VALUES (?,?,?,?,'VOTE_REWARD',1,?,?,?)`).bind(crypto.randomUUID(), eventId, player.id, round.id, player.coinBalance + 1, JSON.stringify({ songId: body.songId }), now));
    }
    await database.batch(statements);
    return;
  }

  if (body.action === 'boost') {
    const round = await requireRoundSong(body.roundId, body.songId, eventId);
    const amount = Number(body.amount);
    const power = BOOSTS[amount];
    if (!power) throw new HttpError(400, 'Pick a boost size.');
    const debit = await database.prepare(`UPDATE players SET coin_balance=coin_balance-?1 WHERE id=?2 AND coin_balance>=?1`).bind(amount, player.id).run();
    if (!debit.meta.changes) throw new HttpError(409, 'Not enough Pull Coins.');
    await database.batch([
      database.prepare(`INSERT INTO song_boosts (id,event_id,round_id,player_id,song_id,coins_spent,boost_power,created_at) VALUES (?,?,?,?,?,?,?,?)`).bind(crypto.randomUUID(), eventId, round.id, player.id, body.songId, amount, power, now),
      database.prepare(`INSERT INTO coin_transactions (id,event_id,player_id,round_id,type,amount,balance_after,metadata,created_at) SELECT ?,?,id,?,'BOOST_SPEND',?,coin_balance,?,? FROM players WHERE id=?`).bind(crypto.randomUUID(), eventId, round.id, -amount, JSON.stringify({ songId: body.songId, power }), now, player.id),
    ]);
    return;
  }

  if (body.action === 'picks') {
    const ids = Array.isArray(body.songIds) ? body.songIds.map(String) : null;
    if (!ids || ids.length > MAX_PICKS || new Set(ids).size !== ids.length) throw new HttpError(400, `Choose up to ${MAX_PICKS} different songs.`);
    if (ids.length) {
      const known = await database.prepare(`SELECT song_id AS id FROM event_songs WHERE event_id=? AND status NOT IN ('UNAVAILABLE','PLAYING','QUEUED') AND song_id IN (${ids.map(() => '?').join(',')})`).bind(eventId, ...ids).all<{ id: string }>();
      if (known.results.length !== ids.length) throw new HttpError(409, 'One of those songs is already playing or coming up. Pick another.');
    }
    await database.batch([
      database.prepare(`DELETE FROM player_picks WHERE event_id=? AND player_id=?`).bind(eventId, player.id),
      ...ids.map((songId, index) => database.prepare(`INSERT INTO player_picks (event_id,player_id,song_id,rank,created_at) VALUES (?,?,?,?,?)`).bind(eventId, player.id, songId, index + 1, now)),
    ]);
    return;
  }

  if (body.action === 'request') {
    const song = await database.prepare(`SELECT 1 FROM event_songs WHERE event_id=? AND song_id=? AND status!='UNAVAILABLE'`).bind(eventId, body.songId ?? '').first();
    if (!song) throw new HttpError(400, 'That song is not on tonight’s list.');
    const added = await database.prepare(`INSERT OR IGNORE INTO song_requests (id,event_id,player_id,song_id,created_at) VALUES (?,?,?,?,?)`).bind(crypto.randomUUID(), eventId, player.id, body.songId, now).run();
    if (added.meta.changes) await database.prepare(`UPDATE event_songs SET request_count=request_count+1 WHERE event_id=? AND song_id=?`).bind(eventId, body.songId).run();
    return;
  }

  throw new HttpError(400, 'Unknown action.');
}

async function producerAction(eventId: string, body: Body) {
  await keyMatches(body.key);
  const database = db();
  const event = await eventRow(eventId);
  const playing = await database.prepare(`SELECT song_id AS id FROM event_songs WHERE event_id=? AND status='PLAYING'`).bind(eventId).first<{ id: string }>();

  switch (body.action) {
    case 'check-key':
      return;
    case 'stage-progress': { // the Main Stage checks in while it plays and tells us the song's real length
      const duration = Math.round(Number(body.amount));
      const statements = [database.prepare(`UPDATE events SET stage_seen_at=? WHERE id=?`).bind(Date.now(), eventId)];
      if (body.songId && duration > 20 && duration < 1200) statements.push(database.prepare(`UPDATE songs SET duration_seconds=? WHERE id=?`).bind(duration, body.songId));
      await database.batch(statements);
      return;
    }
    case 'song-ended': // reported by the Main Stage's player
      if (body.songId && playing?.id === body.songId) await finishSong(eventId, body.songId, 'PLAYED');
      return;
    case 'song-error': // the Stage could not play this video
      if (body.songId && playing?.id === body.songId) {
        await finishSong(eventId, body.songId, 'SKIPPED', 'Video unavailable on stage');
        await database.batch([
          database.prepare(`UPDATE event_songs SET status='UNAVAILABLE' WHERE event_id=? AND song_id=?`).bind(eventId, body.songId),
          database.prepare(`DELETE FROM player_picks WHERE event_id=? AND song_id=?`).bind(eventId, body.songId),
          compactPicks(eventId),
        ]);
        await logAction(eventId, 'playback.unavailable', { songId: body.songId });
      }
      return;
    case 'skip': {
      const reason = String(body.reason ?? '').trim().slice(0, 140);
      if (!reason) throw new HttpError(400, 'Give a reason for the emergency skip.');
      if (!playing) throw new HttpError(409, 'Nothing is playing.');
      await finishSong(eventId, playing.id, 'SKIPPED', reason);
      await logAction(eventId, 'playback.emergencySkip', { songId: playing.id, reason });
      return;
    }
    case 'pause':
      await database.prepare(`UPDATE events SET autopilot_enabled=0 WHERE id=?`).bind(eventId).run();
      await logAction(eventId, 'autopilot.pause', {});
      return;
    case 'resume':
      await database.batch([
        database.prepare(`UPDATE events SET autopilot_enabled=1 WHERE id=?`).bind(eventId),
        // Give the crowd a full countdown again after a pause.
        database.prepare(`UPDATE voting_rounds SET voting_ends_at=? WHERE event_id=? AND status='VOTING_OPEN'`).bind(Date.now() + event.voteSeconds * 1000, eventId),
      ]);
      await logAction(eventId, 'autopilot.resume', {});
      return;
    case 'end':
      await database.prepare(`UPDATE events SET status='ENDED', ended_at=? WHERE id=?`).bind(Date.now(), eventId).run();
      await logAction(eventId, 'show.end', {});
      return;
    case 'reopen':
      await database.batch([
        database.prepare(`UPDATE events SET status='LIVE', ended_at=NULL, autopilot_enabled=1 WHERE id=?`).bind(eventId),
        database.prepare(`UPDATE voting_rounds SET voting_ends_at=? WHERE event_id=? AND status='VOTING_OPEN'`).bind(Date.now() + event.voteSeconds * 1000, eventId),
      ]);
      await logAction(eventId, 'show.start', {});
      return;
    default:
      throw new HttpError(400, 'Unknown producer action.');
  }
}

const PRODUCER_ACTIONS = new Set(['check-key', 'stage-progress', 'song-ended', 'song-error', 'skip', 'pause', 'resume', 'end', 'reopen']);

function failure(error: unknown) {
  if (error instanceof HttpError) return Response.json({ error: error.message }, { status: error.status, headers: { 'Cache-Control': 'no-store' } });
  console.error(error);
  return Response.json({ error: 'The party room is temporarily unavailable.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
}

export async function GET(request: Request, context: RouteContext) {
  try {
    const venue = await venueFrom(context);
    const state = await getState(venue, request.headers.get('x-party-token'));
    return Response.json(state, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return failure(error);
  }
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const venue = await venueFrom(context);
    const eventId = await ensureEvent(venue);
    const body = await request.json().catch(() => ({})) as Body;
    const token = request.headers.get('x-party-token');
    if (body.action && PRODUCER_ACTIONS.has(body.action)) await producerAction(eventId, body);
    else if (token) await audienceAction(eventId, token, body);
    else throw new HttpError(400, 'Missing party session.');
    return Response.json(await getState(venue, token), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return failure(error);
  }
}
