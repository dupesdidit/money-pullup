'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Bot, Check, Coins, Rocket, Search, Sparkles, Trophy, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { catalog } from '@/lib/demo-data';
import type { PartyState } from '@/lib/party-types';

const slug = 'motion-sounds-2026';
const names = ['Soca Sorcerer', 'Dennery Dynamo', 'Fete General', 'Road March Rebel', 'Carnival Commander'];

export function AudienceExperience() {
  const [token, setToken] = useState('');
  const [joined, setJoined] = useState(false);
  const [name, setName] = useState('');
  const [vote, setVote] = useState<string>();
  const [query, setQuery] = useState('');
  const [requested, setRequested] = useState<string[]>([]);
  const [state, setState] = useState<PartyState | null>(null);
  const [tick, setTick] = useState(Date.now());
  const [notice, setNotice] = useState('');
  const filtered = useMemo(() => catalog.filter(song => `${song.title} ${song.artist}`.toLowerCase().includes(query.toLowerCase())), [query]);

  const refresh = async (sessionToken = token) => {
    if (!sessionToken) return;
    const response = await fetch(`/api/events/${slug}?token=${encodeURIComponent(sessionToken)}`, { cache: 'no-store' });
    if (response.ok) {
      const next = await response.json() as PartyState;
      setState(next);
      if (next.me) { setJoined(true); setName(next.me.displayName); }
    }
  };

  useEffect(() => {
    let saved = window.localStorage.getItem(`money-pullup:${slug}:token`);
    if (!saved) {
      saved = crypto.randomUUID();
      window.localStorage.setItem(`money-pullup:${slug}:token`, saved);
    }
    setToken(saved);
    refresh(saved);
    const clock = window.setInterval(() => setTick(Date.now()), 250);
    return () => window.clearInterval(clock);
  }, []);

  useEffect(() => {
    if (!token || !joined) return;
    const polling = window.setInterval(() => refresh(token), 1800);
    return () => window.clearInterval(polling);
  }, [token, joined]);

  const act = async (payload: Record<string, unknown>) => {
    setNotice('');
    const response = await fetch(`/api/events/${slug}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...payload, token }) });
    const next = await response.json();
    if (!response.ok) { setNotice(next.error ?? 'Try that again.'); return null; }
    setState(next);
    return next as PartyState;
  };

  const join = async () => {
    const next = await act({ action: 'join', name });
    if (next) setJoined(true);
  };

  const castVote = async (songId: string) => {
    setVote(songId);
    await act({ action: 'vote', songId });
  };

  const boost = async () => {
    if (!vote) { setNotice('Pull a song before boosting it.'); return; }
    const next = await act({ action: 'boost', songId: vote, amount: 5 });
    if (next) setNotice('Small Pull added: +2 Pull Power.');
  };

  if (!joined) return <main className="phone-shell join-screen"><div className="mobile-top"><a href="/" aria-label="Back"><ArrowLeft /></a><span className="wordmark">MONEY <b>PULLUP!</b></span><span /></div><section className="join-card"><div className="join-orbit"><span>MP!</span></div><p className="kicker">Motion Sounds UK</p><h1>WELCOME<br />TO THE <em>FETE.</em></h1><p>Scan, choose a crowd name and join instantly. Nothing to download.</p><label htmlFor="display-name">Your crowd name</label><input className="app-input" id="display-name" value={name} onChange={event => setName(event.target.value)} placeholder="Enter a name" maxLength={28} /><Button variant="secondary" className="name-button" onClick={() => setName(names[Math.floor(Math.random() * names.length)])}><Sparkles /> Give me a name</Button><Button className="join-button" disabled={!name.trim() || !token} onClick={join}>Join the pullup</Button>{notice && <small>{notice}</small>}<small>No account. No download. Just vibes.</small></section></main>;

  const current = state?.queue.find(song => song.status === 'PLAYING') ?? state?.queue[0];
  const upNext = state?.queue.filter(song => song.status === 'QUEUED') ?? [];
  const secondsLeft = Math.max(0, Math.ceil(((state?.round.votingEndsAt ?? tick) - tick) / 1000));
  const winnerVisible = Boolean(state?.lastWinner && tick - Number(state.lastWinner.resolvedAt) < 7000);

  return <main className="phone-shell audience-screen">
    <header className="audience-header"><a href="/" className="wordmark">MONEY <b>PULLUP!</b></a><div><span>{state?.me?.displayName ?? name}</span><strong>{state?.me?.coinBalance ?? 0} Pull Coins</strong></div></header>
    <section className="now-playing-strip"><div className="tiny-art">♫</div><div><small>Now playing · Full track</small><strong>{current ? `${current.title} · ${current.artist}` : 'Loading playlist…'}</strong>{upNext.length > 0 && <small>Up next: {upNext.map(song => song.title).join(' · ')}</small>}</div><i>LIVE</i></section>
    <section className="demo-lobby"><div><Bot /><span><strong>{state?.players.length ?? 0} players in the party</strong><small>Demo players leave as friends join</small></span></div><div className="coin-wallet"><Coins /> {state?.me?.coinBalance ?? 0}</div></section>
    <section className="mobile-round"><div className="round-line"><span>Round {String(state?.round.number ?? 1).padStart(2, '0')} · Voting closes in</span><strong>00:{String(secondsLeft).padStart(2, '0')}</strong></div><h1>WHAT WE PULLING<br />UP <em>NEXT?</em></h1><p>Vote while the current song keeps playing. Winning tunes join Up Next.</p>
      {winnerVisible && state?.lastWinner && <div className="mobile-winner" role="status" aria-live="assertive"><span>WINNING PULL</span><h2>{state.lastWinner.title}</h2><p>{state.lastWinner.artist}</p><strong>ADDED TO UP NEXT</strong></div>}
      <div className="vote-list">{state?.songs.map((song, index) => <button key={song.id} className={vote === song.id ? 'selected' : ''} onClick={() => castVote(song.id)}><span className="song-index">0{index + 1}</span><span className="song-copy"><b>{song.title}</b><small>{song.artist}{Number(song.boostPower) > 0 ? ` · ${song.boostPower} Pull Power` : ''}</small></span><span className="vote-count">{Number(song.votes ?? 0) + Number(song.boostPower ?? 0)}</span>{vote === song.id && <Check className="vote-check" />}</button>)}</div>
      <div className="boost-bar"><div><Coins /><span><strong>{state?.me?.coinBalance ?? 0} coins</strong><small>Spend 5 to give your song +2 Pull Power</small></span></div><Button disabled={!vote || Number(state?.me?.coinBalance ?? 0) < 5} onClick={boost}><Rocket /> Small Pull</Button></div>
      <div className="vote-confirmation">{notice || (vote ? 'Your pull is locked. You can still switch.' : 'Pick the tune you want to hear next.')}</div>
    </section>
    <section className="request-panel"><div className="panel-title"><div><p className="kicker">Crowd request pool</p><h2>Call a tune</h2></div><Search /></div><input className="app-input" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search approved songs or artists" aria-label="Search approved songs or artists" />{query && <div className="search-results">{filtered.map(song => <button key={song.title} onClick={() => setRequested(currentRequests => currentRequests.includes(song.title) ? currentRequests : [...currentRequests, song.title])}><span><b>{song.title}</b><small>{song.artist} · {song.genre}</small></span><strong>{requested.includes(song.title) ? 'Requested' : '+ Request'}</strong></button>)}</div>}</section>
    <section className="mobile-leaders"><div className="panel-title"><div><p className="kicker">Top pullers</p><h2>Leaderboard</h2></div><Trophy /></div>{state?.players.map((person, index) => <div key={person.id}><b>0{index + 1}</b><span>{person.displayName} {person.isDemo ? <small className="demo-badge">DEMO</small> : null}</span><strong>{person.score} pts</strong></div>)}</section>
    <nav className="mobile-nav"><span><Users />Battle</span><span><Search />Request</span><span><Trophy />Top pullers</span></nav>
  </main>;
}
