'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Search, Sparkles, Trophy, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { catalog, leaders, songs } from '@/lib/demo-data';

const names = ['Soca Sorcerer', 'Dennery Dynamo', 'Fete General', 'Road March Rebel', 'Carnival Commander'];

export function AudienceExperience() {
  const [joined, setJoined] = useState(false);
  const [name, setName] = useState('');
  const [vote, setVote] = useState<string>();
  const [query, setQuery] = useState('');
  const [requested, setRequested] = useState<string[]>([]);
  const filtered = useMemo(() => catalog.filter(song => `${song.title} ${song.artist}`.toLowerCase().includes(query.toLowerCase())), [query]);

  if (!joined) return (
    <main className="phone-shell join-screen">
      <div className="mobile-top"><Link href="/" aria-label="Back"><ArrowLeft /></Link><span className="wordmark">MONEY <b>PULLUP!</b></span><span /></div>
      <section className="join-card">
        <div className="join-orbit"><span>MP!</span></div>
        <p className="kicker">Motion Sounds UK</p><h1>WELCOME<br />TO THE <em>FETE.</em></h1>
        <p>Give us a name so your pulls, points, and requests stay yours all night.</p>
        <label htmlFor="display-name">Your crowd name</label>
        <input className="app-input" id="display-name" value={name} onChange={event => setName(event.target.value)} placeholder="Enter a name" maxLength={28} />
        <Button variant="secondary" className="name-button" onClick={() => setName(names[Math.floor(Math.random() * names.length)])}><Sparkles /> Give me a name</Button>
        <Button className="join-button" disabled={!name.trim()} onClick={() => setJoined(true)}>Join the pullup</Button>
        <small>No account. No spam. Just vibes.</small>
      </section>
    </main>
  );

  return (
    <main className="phone-shell audience-screen">
      <header className="audience-header"><Link href="/" className="wordmark">MONEY <b>PULLUP!</b></Link><div><span>{name}</span><strong>#12 · 18 pts</strong></div></header>
      <section className="now-playing-strip"><div className="tiny-art">♫</div><div><small>Now playing</small><strong>Hard Fete · Bunji Garlin</strong></div><i>LIVE</i></section>
      <section className="mobile-round"><div className="round-line"><span>Round 04</span><strong>00:18</strong></div><h1>WHAT WE PULLING<br />UP <em>NEXT?</em></h1><p>One active pull. Change it anytime before the clock hits zero.</p>
        <div className="vote-list">{songs.map((song, index) => <button key={song.id} className={vote === song.id ? 'selected' : ''} onClick={() => setVote(song.id)}><span className="song-index">0{index + 1}</span><span className="song-copy"><b>{song.title}</b><small>{song.artist}</small></span><span className="vote-count">{song.votes + (vote === song.id ? 1 : 0)}</span>{vote === song.id && <Check className="vote-check" />}</button>)}</div>
        <div className="vote-confirmation">{vote ? <><Check /> Your pull is locked. You can still switch.</> : 'Pick the tune you want to hear next.'}</div>
      </section>
      <section className="request-panel"><div className="panel-title"><div><p className="kicker">Crowd request pool</p><h2>Call a tune</h2></div><Search /></div><input className="app-input" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search approved songs or artists" aria-label="Search approved songs or artists" />
        {query && <div className="search-results">{filtered.map(song => <button key={song.title} onClick={() => setRequested(current => current.includes(song.title) ? current : [...current, song.title])}><span><b>{song.title}</b><small>{song.artist} · {song.genre}</small></span><strong>{requested.includes(song.title) ? 'Requested' : '+ Request'}</strong></button>)}</div>}
      </section>
      <section className="mobile-leaders"><div className="panel-title"><div><p className="kicker">Top pullers</p><h2>Leaderboard</h2></div><Trophy /></div>{leaders.map(player => <div key={player.rank}><b>0{player.rank}</b><span>{player.name}</span><strong>{player.score} pts</strong></div>)}</section>
      <nav className="mobile-nav"><span><Users />Battle</span><span><Search />Request</span><span><Trophy />Top pullers</span></nav>
    </main>
  );
}
