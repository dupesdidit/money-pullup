'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Bot, Check, Coins, Rocket, Search, Sparkles, Trophy, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { clock, partyFetch, useParty } from '@/lib/party-client';

const names = ['Soca Sorcerer', 'Dennery Dynamo', 'Fete General', 'Road March Rebel', 'Carnival Commander', 'Rum Shop Rockstar', 'Jab Jab Genius', 'Wine Queen', 'Steelpan Sensei', 'Mas Camp Mayor'];

export function AudienceExperience({ slug, venueName }: { slug: string; venueName: string }) {
  const [token, setToken] = useState('');
  const [name, setName] = useState('');
  const [pendingVote, setPendingVote] = useState<string>();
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

  // A new round clears the last pick.
  useEffect(() => { setPendingVote(undefined); }, [state?.round.id]);

  const act = async (body: Record<string, unknown>) => {
    setNotice('');
    setBusy(true);
    const result = await partyFetch(slug, { token, body });
    setBusy(false);
    if (result.state) party.accept(result.state);
    if (result.error) setNotice(result.error);
    return result.state ?? null;
  };

  const castVote = async (songId: string) => {
    if (!state || ended) return;
    setPendingVote(songId);
    const next = await act({ action: 'vote', roundId: state.round.id, songId });
    if (!next) setPendingVote(undefined);
  };

  const boost = async () => {
    if (!state || !myVote) { setNotice('Pull a song before boosting it.'); return; }
    const next = await act({ action: 'boost', roundId: state.round.id, songId: myVote, amount: 5 });
    if (next) setNotice('Small Pull added: +2 Pull Power.');
  };

  const filtered = useMemo(() => (state?.catalog ?? []).filter(song => `${song.title} ${song.artist}`.toLowerCase().includes(query.toLowerCase())), [state?.catalog, query]);

  if (!joined) return <main className="phone-shell join-screen"><div className="mobile-top"><a href="/" aria-label="Back"><ArrowLeft /></a><span className="wordmark">MONEY <b>PULLUP!</b></span><span /></div><section className="join-card"><div className="join-orbit"><span>MP!</span></div><p className="kicker">{venueName}</p><h1>WELCOME<br />TO THE <em>FETE.</em></h1><p>Scan, choose a crowd name and join instantly. Nothing to download.</p><label htmlFor="display-name">Your crowd name</label><input className="app-input" id="display-name" value={name} onChange={event => setName(event.target.value)} placeholder="Enter a name" maxLength={28} /><Button variant="secondary" className="name-button" onClick={() => setName(names[Math.floor(Math.random() * names.length)])}><Sparkles /> Give me a name</Button><Button className="join-button" disabled={!name.trim() || !token || busy || ended} onClick={() => act({ action: 'join', name })}>{ended ? 'This show has ended' : 'Join the pullup'}</Button>{(notice || party.offline) && <small>{notice || 'Connecting to the party…'}</small>}<small>No account. No download. Just vibes.</small></section></main>;

  const current = party.playing;
  const between = Boolean(state && !state.round.id && !ended);
  const roundLabel = ended ? 'Show ended' : between ? 'Next battle opens after this song' : paused ? 'Paused by the host' : `Round ${String(state?.round.number ?? 1).padStart(2, '0')} · Voting closes in`;

  return <main className="phone-shell audience-screen">
    <header className="audience-header"><a href="/" className="wordmark">MONEY <b>PULLUP!</b></a><div><span>{state?.me?.displayName}</span><strong>{state?.me?.score ?? 0} pts · {state?.me?.coinBalance ?? 0} coins</strong></div></header>
    <section className="now-playing-strip"><div className="tiny-art">♫</div><div><small>Now playing</small><strong>{current ? `${current.title} · ${current.artist}` : 'Waiting for the first winner…'}</strong>{party.upNext.length > 0 && <small>Up next: {party.upNext.map(song => song.title).join(' · ')}</small>}</div><i>{party.offline ? 'RECONNECTING' : ended ? 'ENDED' : 'LIVE'}</i></section>
    <section className="demo-lobby"><div><Bot /><span><strong>{state?.players.length ?? 0} players in the party</strong><small>{(state?.totals.realPlayers ?? 0) < 4 ? 'Demo players fill empty seats until friends join' : 'Everyone here is real'}</small></span></div><div className="coin-wallet"><Coins /> {state?.me?.coinBalance ?? 0}</div></section>
    <section className="mobile-round"><div className="round-line"><span>{roundLabel}</span><strong>{ended || paused || between ? '--:--' : clock(party.secondsLeft)}</strong></div><h1>WHAT WE PULLING<br />UP <em>NEXT?</em></h1><p>{ended ? 'Thanks for pulling! The host has ended the show.' : 'Vote while the current song keeps playing. Winning tunes join Up Next.'}</p>
      {party.winnerVisible && state?.lastWinner && <div className="mobile-winner" role="status" aria-live="assertive"><span>WINNING PULL</span><h2>{state.lastWinner.title}</h2><p>{state.lastWinner.artist}</p><strong>ADDED TO UP NEXT</strong></div>}
      <div className="vote-list">{state?.songs.map((song, index) => <button key={song.id} disabled={ended} className={myVote === song.id ? 'selected' : ''} onClick={() => castVote(song.id)}><span className="song-index">0{index + 1}</span><span className="song-copy"><b>{song.title}</b><small>{song.artist}{Number(song.boostPower) > 0 ? ` · ${song.boostPower} Pull Power` : ''}</small></span><span className="vote-count">{Number(song.votes ?? 0) + Number(song.boostPower ?? 0)}</span>{myVote === song.id && <Check className="vote-check" />}</button>)}</div>
      <div className="boost-bar"><div><Coins /><span><strong>{state?.me?.coinBalance ?? 0} coins</strong><small>Spend 5 to give your song +2 Pull Power</small></span></div><Button disabled={!myVote || busy || ended || Number(state?.me?.coinBalance ?? 0) < 5} onClick={boost}><Rocket /> Small Pull</Button></div>
      <div className="vote-confirmation" role="status">{notice || (party.offline ? 'Connection lost — retrying…' : myVote ? 'Your pull is locked. You can still switch.' : 'Pick the tune you want to hear next.')}</div>
    </section>
    <section className="request-panel"><div className="panel-title"><div><p className="kicker">Crowd request pool</p><h2>Call a tune</h2></div><Search /></div><input className="app-input" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search tonight's songs or artists" aria-label="Search tonight's songs or artists" />{query && <div className="search-results">{filtered.length ? filtered.map(song => <button key={song.id} disabled={song.requestedByMe || busy || ended} onClick={() => act({ action: 'request', songId: song.id })}><span><b>{song.title}</b><small>{song.artist}{song.requests ? ` · ${song.requests} request${song.requests === 1 ? '' : 's'}` : ''}</small></span><strong>{song.requestedByMe ? 'Requested' : '+ Request'}</strong></button>) : <p className="search-empty">Not on tonight&rsquo;s list.</p>}</div>}</section>
    <section className="mobile-leaders"><div className="panel-title"><div><p className="kicker">Top pullers</p><h2>Leaderboard</h2></div><Trophy /></div>{state?.players.map((person, index) => <div key={person.id}><b>{String(index + 1).padStart(2, '0')}</b><span>{person.displayName} {person.isDemo ? <small className="demo-badge">DEMO</small> : null}</span><strong>{person.score} pts</strong></div>)}</section>
    <nav className="mobile-nav"><span><Users />Battle</span><span><Search />Request</span><span><Trophy />Top pullers</span></nav>
  </main>;
}
