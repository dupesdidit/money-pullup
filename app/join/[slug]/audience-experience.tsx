'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Bot, Check, ChevronDown, ChevronUp, CircleHelp, Coins, Volume2, VolumeX, ListMusic, Lock, Plus, Rocket, Search, Sparkles, Trophy, Users, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { clock, partyFetch, useParty } from '@/lib/party-client';
import { isMuted, play, setMuted } from '@/lib/sfx';

const names = ['Soca Sorcerer', 'Dennery Dynamo', 'Fete General', 'Road March Rebel', 'Carnival Commander', 'Rum Shop Rockstar', 'Jab Jab Genius', 'Wine Queen', 'Steelpan Sensei', 'Mas Camp Mayor'];

export function AudienceExperience({ slug, venueName }: { slug: string; venueName: string }) {
  const [token, setToken] = useState('');
  const [name, setName] = useState('');
  const [pendingVote, setPendingVote] = useState<string>();
  const [sending, setSending] = useState<string>(); // the song whose vote is on its way
  const [flash, setFlash] = useState(''); // short-lived reward bubble
  const [draftPicks, setDraftPicks] = useState<string[]>(); // optimistic Next 3 while saving
  const [personal, setPersonal] = useState('');
  const [muted, setMutedState] = useState(false);
  const [guideStep, setGuideStep] = useState<number | null>(null); // how-to-play walkthrough, null = closed
  useEffect(() => { setMutedState(isMuted()); }, []);
  const toggleMute = () => { const next = !muted; setMuted(next); setMutedState(next); if (!next) play('locked'); }; // what the last battle meant for you
  const searchRef = useRef<HTMLInputElement>(null);
  const lastRound = useRef<{ id: string; vote?: string; picks: string[] }>({ id: '', picks: [] });
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const party = useParty(slug, token || undefined, Boolean(token));
  const { state } = party;
  const joined = Boolean(state?.me);
  const ended = state?.event.status === 'ENDED';
  const paused = state ? !state.event.autopilot && !ended : false;
  const myVote = pendingVote ?? state?.me?.voteSongId ?? undefined;

  useEffect(() => {
    const storageKey = `money-pullup:${slug}:token`;
    let saved = window.localStorage.getItem(storageKey);
    if (!saved) {
      saved = crypto.randomUUID();
      window.localStorage.setItem(storageKey, saved);
    }
    setToken(saved);
  }, [slug]);

  const picks = draftPicks ?? state?.me?.picks ?? [];

  // When a battle closes, tell this player how their pull did, then clear the last vote.
  useEffect(() => {
    const roundId = state?.round.id ?? '';
    const previous = lastRound.current;
    if (previous.id && roundId !== previous.id && state?.lastWinner) {
      const winner = state.lastWinner;
      const lines: string[] = [];
      if (previous.vote === winner.id) lines.push(`Your pick won! +${state.pullRules.winnerReward} pts & coins`);
      else if (previous.vote) lines.push(`Your pick didn't make it this time. Go again!`);
      if (previous.picks.includes(winner.id)) lines.push(`Called it! "${winner.title}" was in your Next 3: +${state.pullRules.pickWinReward}`);
      setPersonal(lines.join(' · '));
      const won = previous.vote === winner.id, called = previous.picks.includes(winner.id);
      buzz(won || called ? [40, 60, 40] : 20);
      if (won) play('win'); else if (called) play('calledIt'); else if (previous.vote) play('lose');
      if (won && called) window.setTimeout(() => play('calledIt'), 700);
    }
    if (roundId !== previous.id) setPendingVote(undefined);
    lastRound.current = { id: roundId, vote: roundId !== previous.id ? undefined : (state?.me?.voteSongId ?? undefined), picks: state?.me?.picks ?? [] };
  }, [state?.round.id, state?.me?.voteSongId, state?.me?.picks, state?.lastWinner, state?.pullRules]);

  useEffect(() => { if (!personal) return; const timer = window.setTimeout(() => setPersonal(''), 9000); return () => window.clearTimeout(timer); }, [personal]);
  // First time someone joins, walk them through the game once.
  useEffect(() => {
    if (joined && !window.localStorage.getItem(GUIDE_KEY)) setGuideStep(0);
  }, [joined]);
  const closeGuide = () => { window.localStorage.setItem(GUIDE_KEY, '1'); setGuideStep(null); play('locked'); };
  const roundOpen = Boolean(state?.round.id) && !ended && !paused;
  const ticking = roundOpen && Boolean(myVote) && party.secondsLeft > 0 && party.secondsLeft <= 5 ? party.secondsLeft : 0;
  useEffect(() => { if (ticking) play('tick'); }, [ticking]);
  useEffect(() => { if (!flash) return; const timer = window.setTimeout(() => setFlash(''), 1800); return () => window.clearTimeout(timer); }, [flash]);

  const act = async (body: Record<string, unknown>) => {
    setNotice('');
    setBusy(true);
    const result = await partyFetch(slug, { token, body });
    setBusy(false);
    if (result.state) party.accept(result.state);
    if (result.error) { setNotice(result.error); play('error'); }
    return result.state ?? null;
  };

  const castVote = async (songId: string) => {
    if (!state || ended || paused || !state.round.id || songId === myVote) return;
    const first = !myVote;
    buzz(15);
    play('tap');
    setPendingVote(songId);
    setSending(songId);
    const next = await act({ action: 'vote', roundId: state.round.id, songId });
    setSending(undefined);
    if (!next) { setPendingVote(undefined); return; }
    buzz([30, 40, 30]);
    play(first ? 'locked' : 'switch');
    setFlash(first ? '+1 pt · +1 coin' : 'Switched');
  };

  const savePicks = async (list: string[]) => {
    setDraftPicks(list);
    buzz(12);
    const next = await act({ action: 'picks', songIds: list });
    setDraftPicks(undefined);
    if (next) setNotice('');
  };
  const addPick = (songId: string) => { if (picks.length < 3 && !picks.includes(songId)) { play('pickAdd'); void savePicks([...picks, songId]); setQuery(''); } };
  const removePick = (songId: string) => { play('pickRemove'); void savePicks(picks.filter(id => id !== songId)); };
  const movePick = (index: number, by: number) => {
    const list = [...picks];
    const target = index + by;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
    play('switch');
    void savePicks(list);
  };

  const boost = async () => {
    if (!state || !myVote) { setNotice('Pick a song before boosting it.'); return; }
    const next = await act({ action: 'boost', roundId: state.round.id, songId: myVote, amount: 5 });
    if (next) { setFlash('+6 votes'); buzz([20, 30, 20]); play('boost'); }
  };

  const catalogById = useMemo(() => new Map((state?.catalog ?? []).map(song => [song.id, song])), [state?.catalog]);
  const filtered = useMemo(() => {
    const all = state?.catalog ?? [];
    if (!query.trim()) return [...all].filter(song => song.picks > 0 && !picks.includes(song.id)).sort((a, b) => b.picks - a.picks).slice(0, 5);
    return all.filter(song => `${song.title} ${song.artist}`.toLowerCase().includes(query.toLowerCase()));
  }, [state?.catalog, query, picks]);

  if (!joined) return <main className="phone-shell join-screen"><div className="mobile-top"><a href="/" aria-label="Back"><ArrowLeft /></a><span className="wordmark">MONEY <b>PULLUP!</b></span><span /></div><section className="join-card"><div className="join-orbit"><span>MP!</span></div><p className="kicker">{venueName}</p><h1>WELCOME<br />TO THE <em>FETE.</em></h1><p>A game where <b>you</b> choose the music.</p><ol className="join-steps"><li><i>1</i><span>✍️</span>Pick a name</li><li><i>2</i><span>👆</span>Tap the song you want</li><li><i>3</i><span>🎶</span>Most votes plays next!</li></ol><label htmlFor="display-name">Your crowd name</label><input className="app-input" id="display-name" value={name} onChange={event => setName(event.target.value)} placeholder="Enter a name" maxLength={28} /><Button variant="secondary" className="name-button" onClick={() => setName(names[Math.floor(Math.random() * names.length)])}><Sparkles /> Give me a name</Button><Button className="join-button" disabled={!name.trim() || !token || busy || ended} onClick={() => act({ action: 'join', name })}>{ended ? 'This show has ended' : 'Join the pullup'}</Button>{(notice || party.offline) && <small>{notice || 'Connecting to the party…'}</small>}<small>Free. No account. No download.</small></section></main>;

  const current = party.playing;
  const between = Boolean(state && !state.round.id && !ended);
  const open = Boolean(state?.round.id) && !ended && !paused;
  const roundLabel = ended ? 'Show ended' : between ? 'Next battle opens after this song' : paused ? 'Paused by the host' : `Round ${state?.round.number ?? 1} · Time left to vote`;
  const battle = state?.songs ?? [];
  const totalPull = Math.max(1, state?.totals.pull ?? 0);
  const leader = battle[0];
  const mineIndex = battle.findIndex(song => song.id === myVote);
  const mine = mineIndex >= 0 ? battle[mineIndex] : undefined;
  const gap = mine && leader ? Number(leader.pull ?? 0) - Number(mine.pull ?? 0) : 0;
  const rules = state?.pullRules;
  const urgent = open && party.secondsLeft <= 10;
  const clearLeader = leader && Number(leader.pull ?? 0) > Number(battle[1]?.pull ?? 0) ? leader.id : undefined;

  const coins = Number(state?.me?.coinBalance ?? 0);
  const queueSize = state?.queueRules.size ?? 3;
  const cutoff = state?.queueRules.cutoff ?? 0;
  const queueFull = cutoff > 0 || party.upNext.length >= queueSize;
  const songLength = Number(current?.durationSeconds ?? 210);
  const songElapsed = current?.startedAt ? Math.min(songLength, Math.max(0, Math.floor((party.now - Number(current.startedAt)) / 1000))) : 0;
  const songProgress = songLength ? songElapsed / songLength : 0;
  const winnerMadeIt = state?.lastWinner ? state.lastWinner.madeQueue !== 0 && state.lastWinner.madeQueue !== false : true;
  const behind = Boolean(mine) && gap > 0;
  const coach: { emoji: string; text: string; go?: { label: string; to: string } } =
    party.offline ? { emoji: '📶', text: 'Hold on, we are reconnecting…' }
    : ended ? { emoji: '🎉', text: 'The party is over. Thanks for playing!' }
    : paused ? { emoji: '⏸️', text: 'The DJ paused the game. Hang tight, it will start again soon.' }
    : party.winnerVisible ? { emoji: '🏆', text: winnerMadeIt ? 'We have a winner! It joined Up Next. A new vote is starting now…' : 'That winner did not have enough votes to beat Up Next. New vote starting now!' }
    : between ? { emoji: '🎶', text: 'Enjoy the song! A new vote starts in a moment.' }
    : !myVote && party.secondsLeft <= 5 ? { emoji: '⏰', text: 'Hurry! Tap a song now, the vote is almost over!' }
    : !myVote ? { emoji: '👇', text: 'Your turn! Tap the song you want to hear next.' }
    : behind && coins >= 5 ? { emoji: '🚀', text: `Your song is behind by ${gap}. Tap BOOST to give it +6 votes!`, go: { label: 'Boost', to: 'boost' } }
    : behind ? { emoji: '📣', text: `Your song is behind by ${gap}. Ask a friend to pick it too!` }
    : picks.length < 3 ? { emoji: '⭐', text: 'Nice pick! Now choose your 3 favourite songs. They get free extra votes.', go: { label: 'Choose 3', to: 'next3' } }
    : mine?.id === clearLeader ? { emoji: '😎', text: 'Your song is winning! Keep it up until the clock hits zero.' }
    : { emoji: '🤞', text: "It's a tie! One more vote decides it." };
  const coachGo = (to: string) => { if (to === 'boost') void boost(); else document.getElementById(to)?.scrollIntoView({ behavior: 'smooth' }); };

  const standing = !mine ? '' : mine.id === clearLeader
    ? `Leading by ${Number(mine.pull ?? 0) - Number(battle[1]?.pull ?? 0)} ${Number(mine.pull ?? 0) - Number(battle[1]?.pull ?? 0) === 1 ? 'vote' : 'votes'}. Hold it down!`
    : gap === 0 ? 'Tied for the lead. One more vote settles it!'
    : `#${mineIndex + 1} of ${battle.length} · ${gap} ${gap === 1 ? 'vote' : 'votes'} behind "${leader?.title}". Get your friends on it!`;

  return <main className="phone-shell audience-screen">
    <header className="audience-header"><a href="/" className="wordmark">MONEY <b>PULLUP!</b></a><button className="help-button" onClick={() => setGuideStep(0)} aria-label="How to play"><CircleHelp /><span>How to play</span></button><button className="sfx-toggle" onClick={toggleMute} aria-pressed={!muted} aria-label={muted ? 'Turn sound effects on' : 'Turn sound effects off'}>{muted ? <VolumeX /> : <Volume2 />}<span>{muted ? 'Sound off' : 'Sound on'}</span></button><div><span>{state?.me?.displayName}</span><strong>{state?.me?.score ?? 0} pts · {state?.me?.coinBalance ?? 0} coins</strong></div></header>
    <section className="now-playing-strip"><div className="tiny-art">♫</div><div className="np-copy"><small>🎵 Playing now · the whole song plays</small><strong>{current ? `${current.title} · ${current.artist}` : 'Waiting for the first winner…'}</strong>{current && <div className="np-progress"><div><i style={{ width: `${songProgress * 100}%` }} /></div><span>{clock(songElapsed)} / {clock(songLength)}</span></div>}</div><i>{party.offline ? 'RECONNECTING' : ended ? 'ENDED' : 'LIVE'}</i></section>
    <section className="up-next"><p><b>⏭️ Up Next</b> <span>{queueFull ? (cutoff > 0 ? `Full! A song needs more than ${cutoff} votes to get in.` : 'Full! Win a vote to take the last spot.') : `${queueSize - party.upNext.length} open ${queueSize - party.upNext.length === 1 ? 'spot' : 'spots'}. Win a vote to get in!`}</span></p>{party.upNext.length ? <ol>{party.upNext.map((song, index) => <li key={song.id}><i>{index + 1}</i><span>{song.title}</span><small>{Number(song.queuePull ?? 0)} votes</small></li>)}</ol> : <small className="up-next-empty">Nothing yet. The next vote winner goes here.</small>}</section>
    <section className="demo-lobby"><div><Bot /><span><strong>{state?.players.length ?? 0} players in the party</strong><small>{(state?.totals.realPlayers ?? 0) < 4 ? 'Demo players fill empty seats until friends join' : 'Everyone here is real'}</small></span></div><div className="coin-wallet"><Coins /> {state?.me?.coinBalance ?? 0}</div></section>
    <section className="mobile-round" id="battle"><div className={`round-line${urgent ? ' urgent' : ''}`}><span>{roundLabel}</span><strong>{ended || paused || between ? '--:--' : clock(party.secondsLeft)}</strong></div>
      {open && <div className="round-progress"><i style={{ width: `${Math.min(100, (party.secondsLeft / Math.max(1, state?.round.voteSeconds ?? 30)) * 100)}%` }} /></div>}
      <h1>PICK THE NEXT SONG<br />YOU WANT TO <em>HEAR</em></h1><p>{ended ? 'Thanks for picking! The host has ended the show.' : `Tap a song. Every ${state?.round.voteSeconds ?? 15} seconds the song with the most votes goes into Up Next. The music never stops!`}</p>
      {party.winnerVisible && state?.lastWinner && <div className="mobile-winner" role="status" aria-live="assertive"><span>🏆 THE WINNER IS</span><h2>{state.lastWinner.title}</h2><p>{state.lastWinner.artist}</p><strong>{winnerMadeIt ? "IT'S IN UP NEXT 🎶" : `NOT ENOUGH VOTES FOR UP NEXT. TRY AGAIN!`}</strong>{personal && <em className="personal-result">{personal}</em>}</div>}
      {!party.winnerVisible && personal && <div className="personal-banner" role="status">{personal}</div>}
      <div className={`coach${!myVote && open ? ' coach-act' : ''}`} role="status" aria-live="polite"><span className="coach-emoji" aria-hidden>{coach.emoji}</span><p>{coach.text}</p>{coach.go && <button onClick={() => coachGo(coach.go!.to)}>{coach.go.label}</button>}</div>
      <div className={`vote-list${open ? '' : ' round-closed'}${open && !myVote ? ' waiting-for-you' : ''}`}>{battle.map((song, index) => {
        const share = Math.round((Number(song.pull ?? 0) / totalPull) * 100);
        const selected = myVote === song.id;
        return <button key={song.id} disabled={!open} aria-pressed={selected} className={`${selected ? 'selected' : ''}${sending === song.id ? ' sending' : ''}${song.id === clearLeader ? ' leading' : ''}`} onClick={() => castVote(song.id)}>
          <span className="share-bar" style={{ width: `${share}%` }} />
          <span className="song-index">{song.id === clearLeader ? '👑' : `0${index + 1}`}</span>
          <span className="song-copy"><b>{song.title}</b><small>{song.artist}</small><span className="song-tags">{selected && <em className="tag-you"><Check /> Your pick</em>}{song.myPickRank && <em className="tag-pick">Your Next 3 · #{song.myPickRank}</em>}{Number(song.pickPower) > 0 && <em>+{song.pickPower} from Next 3</em>}{Number(song.boostPower) > 0 && <em>+{song.boostPower} boost</em>}</span></span>
          <span className="vote-count"><b>{Number(song.pull ?? 0)}</b><small>{Number(song.pull ?? 0) === 1 ? 'vote' : 'votes'}</small></span>
        </button>;
      })}</div>
      {flash && <div className="reward-flash" aria-hidden>{flash}</div>}
      {mine && open ? <div className="locked-card" role="status" aria-live="polite"><Lock /><span><strong>Locked in: {mine.title}</strong><small>{standing}</small><small>Changed your mind? Tap another song.</small></span></div>
        : (notice ? <div className="vote-confirmation" role="alert">{notice}</div> : null)}
      {mine && notice && <div className="vote-confirmation" role="alert">{notice}</div>}
      <div className="boost-bar"><div><Coins /><span><strong>{coins} coins</strong><small>{myVote ? `Spend 5 coins to give "${mine?.title ?? 'your song'}" +6 votes` : 'You earn coins by playing. Pick a song, then spend coins to help it win.'}</small></span></div><Button disabled={!myVote || busy || !open || Number(state?.me?.coinBalance ?? 0) < 5} onClick={boost}><Rocket /> Boost +6</Button></div>
    </section>
    <section className="next3-panel" id="next3"><div className="panel-title"><div><p className="kicker">⭐ Your favourites</p><h2>My Next 3</h2></div><ListMusic /></div>
      <ul className="next3-help"><li>⭐ Choose 3 songs you love.</li><li>🗳️ When one shows up in a vote, it gets <b>free extra votes</b>: #1 gets +{rules?.picks[0] ?? 3}, #2 gets +{rules?.picks[1] ?? 2}, #3 gets +{rules?.picks[2] ?? 1}.</li><li>🏆 If one wins, you get +{rules?.pickWinReward ?? 2} points and can choose a new one.</li></ul>
      <ol className="next3-slots">{[0, 1, 2].map(index => {
        const song = picks[index] ? catalogById.get(picks[index]) : undefined;
        const inBattle = song && battle.some(item => item.id === song.id);
        return song ? <li key={song.id} className="filled"><span className="slot-rank">#{index + 1}<small>+{rules?.picks[index] ?? 3 - index}</small></span><span className="slot-copy"><b>{song.title}</b><small>{song.artist}{inBattle ? ' · In this battle now!' : ''}</small></span><span className="slot-actions"><button aria-label={`Move ${song.title} up`} disabled={index === 0 || busy} onClick={() => movePick(index, -1)}><ChevronUp /></button><button aria-label={`Move ${song.title} down`} disabled={index === picks.length - 1 || busy} onClick={() => movePick(index, 1)}><ChevronDown /></button><button aria-label={`Remove ${song.title}`} disabled={busy} onClick={() => removePick(song.id)}><X /></button></span></li>
          : <li key={`empty-${index}`} className="empty"><button onClick={() => searchRef.current?.focus()} disabled={ended}><span className="slot-rank">#{index + 1}</span><span className="slot-copy"><b>Tap to add a song</b><small>Then type a song or artist name</small></span><Plus /></button></li>;
      })}</ol>
      <div className="search-wrap"><Search /><input ref={searchRef} className="app-input" value={query} onChange={event => setQuery(event.target.value)} placeholder={picks.length >= 3 ? 'Your 3 are set. Remove one to swap' : 'Search songs or artists'} aria-label="Search tonight's songs or artists" /></div>
      {filtered.length > 0 && <div className="search-results">{!query.trim() && <p className="results-label">Crowd favourites right now</p>}{filtered.map(song => {
        const chosen = picks.includes(song.id);
        const comingUp = song.status === 'PLAYING' || song.status === 'QUEUED';
        const label = chosen ? 'In your 3' : comingUp ? (song.status === 'PLAYING' ? 'Playing now' : 'Coming up') : picks.length >= 3 ? 'Full' : '+ Add';
        return <button key={song.id} disabled={chosen || comingUp || picks.length >= 3 || busy || ended} onClick={() => addPick(song.id)}><span><b>{song.title}</b><small>{song.artist}{song.picks ? ` · ${song.picks} ${song.picks === 1 ? 'person has' : 'people have'} it in their 3` : ''}</small></span><strong>{label}</strong></button>;
      })}</div>}
      {query.trim() && !filtered.length && <p className="search-empty">Not on tonight&rsquo;s list.</p>}
    </section>
    <section className="mobile-leaders" id="leaders"><div className="panel-title"><div><p className="kicker">🏅 Who&rsquo;s winning</p><h2>Leaderboard</h2></div><Trophy /></div><p className="leader-help">You get points when you vote and when your song wins.</p>{state?.players.map((person, index) => <div key={person.id} className={person.id === state?.me?.id ? 'me' : ''}><b>{String(index + 1).padStart(2, '0')}</b><span>{person.displayName} {person.isDemo ? <small className="demo-badge">DEMO</small> : null}{person.id === state?.me?.id ? <small className="demo-badge you">YOU</small> : null}</span><strong>{person.score} pts</strong></div>)}</section>
    {guideStep !== null && <HowToPlay step={guideStep} setStep={setGuideStep} done={closeGuide} rules={rules} />}
    <nav className="mobile-nav"><a href="#battle"><Users />Battle</a><a href="#next3"><ListMusic />My Next 3{picks.length ? ` (${picks.length})` : ''}</a><a href="#leaders"><Trophy />Top pullers</a></nav>
  </main>;
}

const GUIDE_KEY = 'money-pullup:guide-seen';

const GUIDE = (rules?: { vote: number; picks: number[]; pickWinReward: number; winnerReward: number }) => [
  { emoji: '🎵', title: 'A song is playing', text: 'Everyone in the room is listening to the same music.' },
  { emoji: '👆', title: 'Tap the song you want next', text: 'You will see a few songs. Tap the one you want to hear. That is your pick!' },
  { emoji: '⏱️', title: 'Watch the clock', text: 'Every few seconds the vote ends. The song with the most votes goes into Up Next. Every song plays all the way through!' },
  { emoji: '⭐', title: 'Choose your Next 3', text: `Pick 3 songs you love. When they show up, they get free extra votes. If one wins, you get +${rules?.pickWinReward ?? 2} points!` },
  { emoji: '🪙', title: 'Win points and coins', text: `If your pick wins, you get +${rules?.winnerReward ?? 3} points and coins. Spend 5 coins on BOOST to give your song +6 votes.` },
];

function HowToPlay({ step, setStep, done, rules }: { step: number; setStep: (step: number) => void; done: () => void; rules?: { vote: number; picks: number[]; pickWinReward: number; winnerReward: number } }) {
  const steps = GUIDE(rules);
  const card = steps[step];
  const last = step === steps.length - 1;
  return <div className="guide-backdrop" role="dialog" aria-modal="true" aria-labelledby="guide-title">
    <div className="guide-card" key={step}>
      <p className="guide-count">How to play · {step + 1} of {steps.length}</p>
      <div className="guide-emoji" aria-hidden>{card.emoji}</div>
      <h2 id="guide-title">{card.title}</h2>
      <p>{card.text}</p>
      <div className="guide-dots" aria-hidden>{steps.map((_, index) => <i key={index} className={index === step ? 'on' : ''} />)}</div>
      <div className="guide-actions">
        {step > 0 ? <button className="guide-back" onClick={() => { play('tap'); setStep(step - 1); }}>Back</button> : <button className="guide-back" onClick={done}>Skip</button>}
        <button className="guide-next" onClick={() => { if (last) done(); else { play('tap'); setStep(step + 1); } }}>{last ? "Let's play! 🎉" : 'Next'}</button>
      </div>
    </div>
  </div>;
}

function buzz(pattern: number | number[]) {
  try { navigator.vibrate?.(pattern); } catch { /* not supported */ }
}
