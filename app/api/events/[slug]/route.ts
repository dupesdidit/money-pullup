import { env } from 'cloudflare:workers';
import { songs as demoSongs } from '@/lib/demo-data';

type RouteContext = { params: Promise<{ slug: string }> | { slug: string } };

const demoNames = ['Soca Sorcerer', 'Dennery Dynamo', 'Rum Shop Rockstar'];

async function hashToken(token: string) {
  const bytes = new TextEncoder().encode(token);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function resolveSlug(context: RouteContext) {
  return (await context.params).slug;
}

function db() {
  if (!env.DB) throw new Error('Party database unavailable');
  return env.DB;
}

async function ensureDemoEvent(slug: string) {
  const database = db();
  const eventId = `event-${slug}`;
  const now = Date.now();
  const playable = demoSongs.filter(song => song.youtubeId);
  const statements = [
    database.prepare(`INSERT OR IGNORE INTO organizations (id,name,created_at) VALUES (?,?,?)`).bind('org-money-pullup', 'Money Pull Up', now),
    database.prepare(`INSERT OR IGNORE INTO events (id,organization_id,name,slug,venue,status,minimum_players,vote_duration_seconds,autopilot_enabled,clean_only,started_at,created_at) VALUES (?,?,?,?,?,'LIVE',4,30,1,1,?,?)`).bind(eventId, 'org-money-pullup', 'Motion Sounds UK', slug, 'Live party', now, now),
  ];
  playable.forEach((song, index) => {
    statements.push(database.prepare(`INSERT OR IGNORE INTO songs (id,youtube_video_id,title,artist,genre,clean_status,created_at) VALUES (?,?,?,?,?,'CLEAN_APPROVED',?)`).bind(song.id, song.youtubeId, song.title, song.artist, 'Party', now));
    statements.push(database.prepare(`INSERT OR IGNORE INTO event_songs (event_id,song_id,status,play_order,request_count) VALUES (?,?,?, ?,0)`).bind(eventId, song.id, index === 0 ? 'PLAYING' : 'ELIGIBLE', index));
  });
  demoNames.forEach((name, index) => {
    statements.push(database.prepare(`INSERT OR IGNORE INTO players (id,event_id,session_token_hash,display_name,generated_name,is_demo,score,coin_balance,joined_at,last_seen_at) VALUES (?,?,?,?,1,1,?,10,?,?)`).bind(`demo-${index + 1}-${slug}`, eventId, `demo-token-${index + 1}`, name, 8 - index, now, now));
  });
  const roundId = `${eventId}-round-1`;
  statements.push(database.prepare(`INSERT OR IGNORE INTO voting_rounds (id,event_id,round_number,status,started_at,voting_ends_at) VALUES (?,?,1,'VOTING_OPEN',?,?)`).bind(roundId, eventId, now, now + 30000));
  playable.forEach((song, index) => statements.push(database.prepare(`INSERT OR IGNORE INTO round_songs (round_id,song_id,display_order) VALUES (?,?,?)`).bind(roundId, song.id, index)));
  await database.batch(statements);
  return eventId;
}

async function currentRound(eventId: string) {
  return db().prepare(`SELECT * FROM voting_rounds WHERE event_id=? AND status='VOTING_OPEN' ORDER BY round_number DESC LIMIT 1`).bind(eventId).first<Record<string, number | string>>();
}

async function advanceRound(eventId: string) {
  const database = db();
  const round = await currentRound(eventId);
  if (!round || Number(round.voting_ends_at) > Date.now()) return round;
  const results = await database.prepare(`SELECT rs.song_id, rs.display_order, COUNT(v.player_id) AS votes, COALESCE(SUM(sb.boost_power),0) AS boosts FROM round_songs rs LEFT JOIN votes v ON v.round_id=rs.round_id AND v.song_id=rs.song_id LEFT JOIN song_boosts sb ON sb.round_id=rs.round_id AND sb.song_id=rs.song_id WHERE rs.round_id=? GROUP BY rs.song_id,rs.display_order ORDER BY (COUNT(v.player_id)+COALESCE(SUM(sb.boost_power),0)) DESC,rs.display_order ASC`).bind(round.id).all<{ song_id: string }>();
  const winnerId = results.results[0]?.song_id;
  if (!winnerId) return round;
  const nextNumber = Number(round.round_number) + 1;
  const nextId = `${eventId}-round-${nextNumber}`;
  const now = Date.now();
  const candidates = await database.prepare(`SELECT song_id,display_order FROM round_songs WHERE round_id=? ORDER BY display_order`).bind(round.id).all<{ song_id: string; display_order: number }>();
  const statements = [
    database.prepare(`UPDATE voting_rounds SET status='COMPLETE',winning_song_id=?,resolved_at=? WHERE id=? AND status='VOTING_OPEN'`).bind(winnerId, now, round.id),
    database.prepare(`UPDATE event_songs SET status='QUEUED',play_order=(SELECT COALESCE(MAX(play_order),0)+1 FROM event_songs WHERE event_id=?) WHERE event_id=? AND song_id=? AND status='ELIGIBLE'`).bind(eventId, eventId, winnerId),
    database.prepare(`INSERT OR IGNORE INTO voting_rounds (id,event_id,round_number,status,started_at,voting_ends_at) VALUES (?,?,?,'VOTING_OPEN',?,?)`).bind(nextId, eventId, nextNumber, now, now + 30000),
  ];
  candidates.results.forEach((candidate, index) => statements.push(database.prepare(`INSERT OR IGNORE INTO round_songs (round_id,song_id,display_order) VALUES (?,?,?)`).bind(nextId, candidate.song_id, (index + 1) % candidates.results.length)));
  await database.batch(statements);
  return currentRound(eventId);
}

async function syncDemoVotes(eventId: string, roundId: string) {
  const database = db();
  const real = await database.prepare(`SELECT COUNT(*) AS count FROM players WHERE event_id=? AND is_demo=0 AND last_seen_at>?`).bind(eventId, Date.now() - 120000).first<{ count: number }>();
  const activeDemoCount = Math.max(0, 4 - Number(real?.count ?? 0));
  const demos = await database.prepare(`SELECT id FROM players WHERE event_id=? AND is_demo=1 ORDER BY id`).bind(eventId).all<{ id: string }>();
  const candidates = await database.prepare(`SELECT song_id FROM round_songs WHERE round_id=? ORDER BY display_order`).bind(roundId).all<{ song_id: string }>();
  const statements = demos.results.map((demo, index) => index < activeDemoCount
    ? database.prepare(`INSERT OR IGNORE INTO votes (round_id,player_id,song_id,created_at,updated_at) VALUES (?,?,?,?,?)`).bind(roundId, demo.id, candidates.results[index % candidates.results.length].song_id, Date.now(), Date.now())
    : database.prepare(`DELETE FROM votes WHERE round_id=? AND player_id=?`).bind(roundId, demo.id));
  if (statements.length) await database.batch(statements);
  return activeDemoCount;
}

async function getState(slug: string, token?: string) {
  const database = db();
  const eventId = await ensureDemoEvent(slug);
  const round = await advanceRound(eventId);
  if (!round) throw new Error('No active voting round');
  const activeDemoCount = await syncDemoVotes(eventId, String(round.id));
  const songRows = await database.prepare(`SELECT s.id,s.title,s.artist,s.youtube_video_id AS youtubeId,s.genre,rs.display_order AS displayOrder,COUNT(DISTINCT v.player_id) AS votes,COALESCE(SUM(DISTINCT sb.boost_power),0) AS boostPower FROM round_songs rs JOIN songs s ON s.id=rs.song_id LEFT JOIN votes v ON v.round_id=rs.round_id AND v.song_id=rs.song_id LEFT JOIN song_boosts sb ON sb.round_id=rs.round_id AND sb.song_id=rs.song_id WHERE rs.round_id=? GROUP BY s.id,s.title,s.artist,s.youtube_video_id,s.genre,rs.display_order ORDER BY (COUNT(DISTINCT v.player_id)+COALESCE(SUM(DISTINCT sb.boost_power),0)) DESC,rs.display_order`).bind(round.id).all();
  const queue = await database.prepare(`SELECT s.id,s.title,s.artist,s.youtube_video_id AS youtubeId,es.status,es.play_order AS playOrder FROM event_songs es JOIN songs s ON s.id=es.song_id WHERE es.event_id=? AND es.status IN ('PLAYING','QUEUED') ORDER BY CASE es.status WHEN 'PLAYING' THEN 0 ELSE 1 END,es.play_order`).bind(eventId).all();
  const players = await database.prepare(`SELECT id,display_name AS displayName,is_demo AS isDemo,score,coin_balance AS coinBalance FROM players WHERE event_id=? AND (is_demo=0 OR id IN (SELECT id FROM players WHERE event_id=? AND is_demo=1 ORDER BY id LIMIT ?)) ORDER BY score DESC,joined_at`).bind(eventId, eventId, activeDemoCount).all();
  const previous = await database.prepare(`SELECT vr.round_number AS roundNumber,vr.resolved_at AS resolvedAt,s.id,s.title,s.artist FROM voting_rounds vr JOIN songs s ON s.id=vr.winning_song_id WHERE vr.event_id=? AND vr.status='COMPLETE' ORDER BY vr.round_number DESC LIMIT 1`).bind(eventId).first();
  let me = null;
  if (token) {
    const tokenHash = await hashToken(token);
    me = await database.prepare(`SELECT id,display_name AS displayName,score,coin_balance AS coinBalance FROM players WHERE event_id=? AND session_token_hash=?`).bind(eventId, tokenHash).first();
    if (me) await database.prepare(`UPDATE players SET last_seen_at=? WHERE id=?`).bind(Date.now(), (me as { id: string }).id).run();
  }
  return { event: { id: eventId, slug, name: 'Motion Sounds UK', status: 'LIVE' }, serverTime: Date.now(), round: { id: round.id, number: round.round_number, votingEndsAt: round.voting_ends_at }, songs: songRows.results, queue: queue.results, players: players.results, lastWinner: previous, me };
}

export async function GET(request: Request, context: RouteContext) {
  try {
    const slug = await resolveSlug(context);
    const token = new URL(request.url).searchParams.get('token') ?? undefined;
    return Response.json(await getState(slug, token), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error(error);
    return Response.json({ error: 'The party room is temporarily unavailable.' }, { status: 503 });
  }
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const slug = await resolveSlug(context);
    const eventId = await ensureDemoEvent(slug);
    const body = await request.json() as { action?: string; token?: string; name?: string; songId?: string; amount?: number };
    if (!body.token && body.action !== 'song-ended') return Response.json({ error: 'Missing party session.' }, { status: 400 });
    const database = db();
    const tokenHash = body.token ? await hashToken(body.token) : '';
    if (body.action === 'join') {
      const cleanName = String(body.name ?? '').trim().slice(0, 28);
      if (!cleanName) return Response.json({ error: 'Choose a crowd name.' }, { status: 400 });
      const existing = await database.prepare(`SELECT id FROM players WHERE event_id=? AND session_token_hash=?`).bind(eventId, tokenHash).first<{ id: string }>();
      if (existing) await database.prepare(`UPDATE players SET display_name=?,last_seen_at=? WHERE id=?`).bind(cleanName, Date.now(), existing.id).run();
      else {
        const playerId = crypto.randomUUID();
        const now = Date.now();
        await database.batch([
          database.prepare(`INSERT INTO players (id,event_id,session_token_hash,display_name,generated_name,is_demo,score,coin_balance,joined_at,last_seen_at) VALUES (?,?,?,?,0,0,0,10,?,?)`).bind(playerId, eventId, tokenHash, cleanName, now, now),
          database.prepare(`INSERT INTO coin_transactions (id,event_id,player_id,type,amount,balance_after,metadata,created_at) VALUES (?,?,?,'JOIN_BONUS',10,10,?,?)`).bind(crypto.randomUUID(), eventId, playerId, JSON.stringify({ reason: 'Welcome to the party' }), now),
        ]);
      }
    } else {
      const player = await database.prepare(`SELECT id,coin_balance AS coinBalance FROM players WHERE event_id=? AND session_token_hash=? AND is_demo=0`).bind(eventId, tokenHash).first<{ id: string; coinBalance: number }>();
      if (!player) return Response.json({ error: 'Join the party first.' }, { status: 401 });
      const round = await advanceRound(eventId);
      if (!round) return Response.json({ error: 'No active round.' }, { status: 409 });
      if (body.action === 'vote' && body.songId) {
        const prior = await database.prepare(`SELECT song_id FROM votes WHERE round_id=? AND player_id=?`).bind(round.id, player.id).first();
        const now = Date.now();
        const statements = [database.prepare(`INSERT INTO votes (round_id,player_id,song_id,created_at,updated_at) VALUES (?,?,?,?,?) ON CONFLICT(round_id,player_id) DO UPDATE SET song_id=excluded.song_id,updated_at=excluded.updated_at`).bind(round.id, player.id, body.songId, now, now)];
        if (!prior) {
          statements.push(database.prepare(`UPDATE players SET coin_balance=coin_balance+1,score=score+1 WHERE id=?`).bind(player.id));
          statements.push(database.prepare(`INSERT INTO coin_transactions (id,event_id,player_id,round_id,type,amount,balance_after,metadata,created_at) VALUES (?,?,?,?,'VOTE_REWARD',1,?, ?,?)`).bind(crypto.randomUUID(), eventId, player.id, round.id, player.coinBalance + 1, JSON.stringify({ songId: body.songId }), now));
        }
        await database.batch(statements);
      }
      if (body.action === 'boost' && body.songId) {
        const amount = [5, 15, 30, 50].includes(Number(body.amount)) ? Number(body.amount) : 5;
        const power = ({ 5: 2, 15: 7, 30: 15, 50: 30 } as Record<number, number>)[amount];
        const debit = await database.prepare(`UPDATE players SET coin_balance=coin_balance-? WHERE id=? AND coin_balance>=?`).bind(amount, player.id, amount).run();
        if (!debit.meta.changes) return Response.json({ error: 'Not enough Pull Coins.' }, { status: 409 });
        await database.batch([
          database.prepare(`INSERT INTO song_boosts (id,event_id,round_id,player_id,song_id,coins_spent,boost_power,created_at) VALUES (?,?,?,?,?,?,?,?)`).bind(crypto.randomUUID(), eventId, round.id, player.id, body.songId, amount, power, Date.now()),
          database.prepare(`INSERT INTO coin_transactions (id,event_id,player_id,round_id,type,amount,balance_after,metadata,created_at) VALUES (?,?,?,?,'BOOST_SPEND',?,?,?,?)`).bind(crypto.randomUUID(), eventId, player.id, round.id, -amount, player.coinBalance - amount, JSON.stringify({ songId: body.songId, power }), Date.now()),
        ]);
      }
    }
    if (body.action === 'song-ended' && body.songId) {
      const next = await database.prepare(`SELECT song_id FROM event_songs WHERE event_id=? AND status='QUEUED' ORDER BY play_order LIMIT 1`).bind(eventId).first<{ song_id: string }>();
      const statements = [database.prepare(`UPDATE event_songs SET status='PLAYED',played_at=? WHERE event_id=? AND song_id=? AND status='PLAYING'`).bind(Date.now(), eventId, body.songId)];
      if (next) statements.push(database.prepare(`UPDATE event_songs SET status='PLAYING' WHERE event_id=? AND song_id=?`).bind(eventId, next.song_id));
      await database.batch(statements);
    }
    return Response.json(await getState(slug, body.token));
  } catch (error) {
    console.error(error);
    return Response.json({ error: 'That party action could not be completed.' }, { status: 500 });
  }
}
