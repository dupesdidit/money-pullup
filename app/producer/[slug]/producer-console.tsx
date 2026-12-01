'use client';

import { useEffect, useState } from 'react';
import { Activity, AlertTriangle, BarChart3, CircleStop, ExternalLink, Gauge, Headphones, KeyRound, Music2, Pause, Play, Radio, RotateCcw, Settings, ShieldCheck, SkipForward, Trophy, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { clock, partyFetch, useParty } from '@/lib/party-client';

const colors = ['#ccff35', '#ff7033', '#a98fff', '#58d8ff', '#ff5ca8'];

export function ProducerConsole({ slug }: { slug: string }) {
  const storageKey = `money-pullup:${slug}:producer-key`;
  const [key, setKey] = useState('');
  const [keyInput, setKeyInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [notice, setNotice] = useState('');
  const [skipReason, setSkipReason] = useState('');
  const [skipOpen, setSkipOpen] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [busy, setBusy] = useState(false);
  const party = useParty(slug, undefined, unlocked);
  const { state } = party;

  const send = async (body: Record<string, unknown>, withKey = key) => {
    setBusy(true);
    const result = await partyFetch(slug, { body: { ...body, key: withKey } });
    setBusy(false);
    if (result.state) party.accept(result.state);
    return result;
  };

  const unlock = async (candidate: string) => {
    const result = await send({ action: 'check-key' }, candidate);
    if (result.error) { setNotice(result.error); window.localStorage.removeItem(storageKey); return; }
    window.localStorage.setItem(storageKey, candidate);
    setKey(candidate);
    setUnlocked(true);
    setNotice('');
  };

  useEffect(() => {
    const saved = window.localStorage.getItem(storageKey);
    if (saved) void unlock(saved);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const run = async (body: Record<string, unknown>, done: string) => {
    const result = await send(body);
    setNotice(result.error ?? done);
    return !result.error;
  };

  if (!unlocked) return <main className="producer-shell producer-locked"><section className="producer-main"><header className="producer-header"><div><p className="kicker">Producer · {slug}</p><h1>Show control</h1></div></header>
    <form className="dashboard-card producer-key-card" onSubmit={event => { event.preventDefault(); void unlock(keyInput.trim()); }}><div className="card-label"><span><KeyRound /> Producer key</span></div><p>Enter the producer key to run this show. It stays on this device.</p><input className="app-input" type="password" autoComplete="current-password" value={keyInput} onChange={event => setKeyInput(event.target.value)} placeholder="Producer key" aria-label="Producer key" /><Button type="submit" disabled={!keyInput.trim() || busy}>Unlock controls</Button>{notice && <p role="alert"><AlertTriangle /> {notice}</p>}</form>
  </section></main>;

  const ended = state?.event.status === 'ENDED';
  const running = Boolean(state?.event.autopilot) && !ended;
  const current = party.playing;
  const maxVotes = Math.max(1, ...(state?.songs ?? []).map(song => Number(song.pull ?? 0)));
  const status = ended ? 'SHOW ENDED' : running ? 'AUTOPILOT LIVE' : 'AUTOPILOT PAUSED';
  const statusNote = notice || (ended ? 'Voting is closed. Reopen to continue.' : running ? 'Autopilot is running' : 'Show flow is safely paused');
  const stageLink = `/stage/${slug}?key=${encodeURIComponent(key)}`;

  return <main className="producer-shell"><aside className="producer-sidebar"><a href="/" className="producer-logo">MP!</a><nav>{[{ i: Gauge, n: 'Live' }, { i: Music2, n: 'Music' }, { i: Radio, n: 'Stage' }, { i: ShieldCheck, n: 'Sponsors' }, { i: Users, n: 'Players' }, { i: Trophy, n: 'Prize' }, { i: BarChart3, n: 'Analytics' }, { i: Settings, n: 'Settings' }].map(({ i: Icon, n }, idx) => <button key={n} className={idx === 0 ? 'active' : ''} disabled={idx !== 0} title={idx === 0 ? undefined : 'Coming soon'}><Icon /><span>{n}</span></button>)}</nav></aside>
    <section className="producer-main"><header className="producer-header"><div><p className="kicker">Live show · {state?.event.name ?? slug}</p><h1>Show control</h1></div><div className="health"><span><i /> {party.offline ? 'Connection lost' : 'Connected'}</span><strong>{state?.totals.realPlayers ?? 0} real players</strong></div></header>
      <div className="control-strip"><div><span className={running ? 'status-live' : 'status-paused'}>{status}</span><small role="status">{statusNote}</small></div><div>
        {ended
          ? <Button variant="secondary" disabled={busy} onClick={() => run({ action: 'reopen' }, 'Show reopened')}><RotateCcw />Reopen show</Button>
          : <Button variant="secondary" disabled={busy} onClick={() => run({ action: running ? 'pause' : 'resume' }, running ? 'Show flow is safely paused' : 'Autopilot resumed — fresh countdown')}>{running ? <Pause /> : <Play />}{running ? 'Pause autopilot' : 'Resume autopilot'}</Button>}
        <Button variant="outline" onClick={() => window.open(stageLink, 'money-pullup-stage')}><ExternalLink />Open Main Stage</Button>
        <Button variant="outline" onClick={() => { window.location.href = '/pair'; }}><ExternalLink />Connect a smart TV</Button>
        <Button className="danger-button" disabled={busy || !current || ended} onClick={() => setSkipOpen(open => !open)}><SkipForward />Emergency skip</Button>
        {!ended && <Button variant="destructive" disabled={busy} onClick={async () => { if (!confirmEnd) { setConfirmEnd(true); setNotice('Press End show again to confirm.'); return; } setConfirmEnd(false); await run({ action: 'end' }, 'Show ended'); }}><CircleStop />{confirmEnd ? 'Confirm end' : 'End show'}</Button>}
      </div></div>
      {skipOpen && <form className="dashboard-card skip-card" onSubmit={async event => { event.preventDefault(); if (await run({ action: 'skip', reason: skipReason }, `Skipped ${current?.title ?? 'song'} — logged`)) { setSkipOpen(false); setSkipReason(''); } }}><label htmlFor="skip-reason">Why skip {current?.title}? (logged)</label><input id="skip-reason" className="app-input" value={skipReason} onChange={event => setSkipReason(event.target.value)} placeholder="e.g. explicit version, video stuck, wrong song" maxLength={140} /><Button type="submit" className="danger-button" disabled={!skipReason.trim() || busy}>Skip now</Button></form>}
      <div className="producer-grid"><section className="dashboard-card playback-card"><div className="card-label"><span><Headphones /> Playback lane</span><i>{current ? 'PLAYING' : 'IDLE'}</i></div><div className="current-track"><div className="track-art">{current ? current.title.split(' ').map(word => word[0]).join('').slice(0, 2).toUpperCase() : '—'}</div><div><small>Current song</small><h2>{current?.title ?? 'Nothing playing'}</h2><p>{current?.artist ?? 'The first winner will start here'}</p></div></div><div className="queued"><span>Queued by the crowd</span><strong>{party.upNext.length ? party.upNext.map(song => `${song.title} · ${song.artist}`).join('  |  ') : 'Nothing queued yet'}</strong></div></section>
        <section className="dashboard-card voting-card"><div className="card-label"><span><Activity /> Voting lane</span><i>{ended ? 'CLOSED' : !state?.round.id ? 'WAITING' : running ? `OPEN · ${clock(party.secondsLeft)}` : 'PAUSED'}</i></div><h2>{state?.round.id ? `Round ${String(state.round.number).padStart(2, '0')} battle` : 'Every song is playing or queued'}</h2>{!state?.round.id && !ended && <p className="waiting-note">The next battle opens when the current song ends. Add more songs for this venue to keep battles going.</p>}{state?.songs.map((song, index) => { const total = Number(song.pull ?? 0); return <div className="producer-vote" key={song.id}><span><b>{song.title}</b><small>{song.artist} · {Number(song.votes ?? 0)} votes{Number(song.pickPower) > 0 ? ` · +${song.pickPower} picks` : ''}{Number(song.boostPower) > 0 ? ` · +${song.boostPower} boost` : ''}</small></span><div><i style={{ width: `${(total / maxVotes) * 100}%`, background: colors[index % colors.length] }} /></div><strong>{total}</strong></div>; })}</section>
        <section className="dashboard-card stats-card"><div className="card-label"><span><Users /> Room</span></div><div className="stat-row"><div><small>Real players</small><strong>{state?.totals.realPlayers ?? 0}</strong><span>{state?.players.filter(p => p.isDemo).length ?? 0} demo seats</span></div><div><small>Votes</small><strong>{state?.totals.votes ?? 0}</strong><span>this round</span></div><div><small>Requests</small><strong>{state?.totals.requests ?? 0}</strong><span>all night</span></div></div></section>
        <section className="dashboard-card leaderboard-card"><div className="card-label"><span><Trophy /> Top pullers</span></div>{state?.players.slice(0, 5).map((p, index) => <div key={p.id}><b>{String(index + 1).padStart(2, '0')}</b><span>{p.displayName}{p.isDemo ? ' (demo)' : ''}</span><strong>{p.score} pts</strong></div>)}</section>
        <section className="dashboard-card show-health"><div className="card-label"><span><Activity /> Show health</span><i>{party.offline ? 'CHECK' : 'HEALTHY'}</i></div>{[['Server connection', party.offline ? 'Retrying…' : 'Online'], ['Last sync', state ? `${Math.max(0, Math.round((party.now - state.serverTime) / 1000))}s ago` : '—'], ['Songs available', String(state?.catalog.length ?? 0)], ['Last winner', state?.lastWinner?.title ?? '—']].map(([a, b]) => <div key={a}><span>{a}</span><strong>{b}</strong></div>)}{notice && <p><AlertTriangle /> {notice}</p>}</section>
      </div>
    </section></main>;
}
