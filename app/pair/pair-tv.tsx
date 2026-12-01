'use client';

import { useEffect, useRef, useState } from 'react';
import { venues } from '@/lib/venues';

// The producer's phone connects a smart TV: type (or scan) the code the TV shows,
// pick the venue, and the TV opens that venue's Main Stage. The producer key comes
// from this phone (saved when they unlocked the producer dashboard) or is typed once.

const keyFor = (slug: string) => `money-pullup:${slug}:producer-key`;

export function PairTv() {
  const [code, setCode] = useState('');
  const [slug, setSlug] = useState(venues[0]?.slug ?? '');
  const [key, setKey] = useState('');
  const [savedKey, setSavedKey] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [nearby, setNearby] = useState<{ code: string; waitingSeconds: number }[] | null>(null);
  const [typed, setTyped] = useState(false);
  const typedRef = useRef(false);
  typedRef.current = typed;

  useEffect(() => {
    const fromUrl = new URL(window.location.href).searchParams.get('code');
    if (fromUrl) { setCode(fromUrl.toUpperCase()); setTyped(true); }
    // Start on a venue this phone already has the key for.
    const known = venues.find(venue => window.localStorage.getItem(keyFor(venue.slug)));
    if (known) setSlug(known.slug);
  }, []);

  // Look for TVs on this phone's Wi-Fi that are showing a code. If there's exactly one, pick it.
  useEffect(() => {
    if (done) return;
    let cancelled = false;
    const look = async () => {
      try {
        const response = await fetch('/api/tv', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'nearby' }) });
        const result = await response.json() as { tvs?: { code: string; waitingSeconds: number }[] };
        if (cancelled || !result.tvs) return;
        setNearby(result.tvs);
        const tvs = result.tvs;
        // Follow the TV: keep a picked code while it's still waiting, else switch to the only TV here (or clear).
        if (!typedRef.current) setCode(current => tvs.some(tv => tv.code === current) ? current : tvs.length === 1 ? tvs[0].code : '');
      } catch { /* offline: typing the code still works */ }
    };
    void look();
    const timer = window.setInterval(look, 3000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [done]);

  useEffect(() => {
    const stored = slug ? window.localStorage.getItem(keyFor(slug)) : null;
    setSavedKey(Boolean(stored));
    setKey(stored ?? '');
  }, [slug]);

  const connect = async () => {
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/tv', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'pair', code, slug, key: key.trim() }) });
      const result = await response.json() as { ok?: boolean; venueName?: string; error?: string };
      if (!result.ok) { setError(result.error ?? 'That didn’t work. Try again.'); if (response.status === 403) { window.localStorage.removeItem(keyFor(slug)); setSavedKey(false); setKey(''); } return; }
      window.localStorage.setItem(keyFor(slug), key.trim());
      setDone(result.venueName ?? slug);
    } catch {
      setError('Can’t reach the internet. Try again.');
    } finally { setBusy(false); }
  };

  if (done) return <main className="pair-shell"><section className="pair-card"><p className="tv-kicker">TV connected</p><h1>Look at the TV 📺</h1><p>It’s opening the <b>{done}</b> Main Stage now. If the TV asks, press <b>OK</b> on the remote to turn the sound on.</p><button className="tv-button" onClick={() => { setDone(''); setCode(''); setTyped(false); }}>Connect another TV</button></section></main>;

  return <main className="pair-shell"><form className="pair-card" onSubmit={event => { event.preventDefault(); void connect(); }}>
    <p className="tv-kicker">Money Pullup!</p>
    <h1>Connect a TV</h1>
    <div className="pair-field"><span>1. Pick the TV</span>
      {nearby && nearby.length > 0 ? <div className="pair-venues pair-tvs">{nearby.map(tv => <button type="button" key={tv.code} className={tv.code === code ? 'active' : ''} onClick={() => { setCode(tv.code); setTyped(false); }}><span>📺 TV</span><b>{tv.code}</b><small>on your Wi-Fi</small></button>)}</div>
        : <p className="pair-looking">{nearby ? 'Looking for TVs on your Wi-Fi… Open /tv on the TV.' : 'Looking for TVs on your Wi-Fi…'}</p>}
      {typed || !nearby?.length || (code && !nearby.some(tv => tv.code === code))
        ? <input className="app-input pair-code" value={code} onChange={event => { setTyped(true); setCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4)); }} placeholder="ABCD" autoCapitalize="characters" autoComplete="off" inputMode="text" aria-label="TV code" />
        : <button type="button" className="pair-type-link" onClick={() => setTyped(true)}>TV not here? Type its code instead</button>}
      {!nearby?.length && <small>Or type the 4 letters on the TV. Works even if the TV is on a different Wi-Fi.</small>}
    </div>
    <div className="pair-field"><span>2. Pick the venue</span><div className="pair-venues">{venues.map(venue => <button type="button" key={venue.slug} className={venue.slug === slug ? 'active' : ''} onClick={() => setSlug(venue.slug)}>{venue.name}</button>)}</div></div>
    {savedKey ? <p className="pair-ok">✓ This phone already has the producer key for this venue.</p>
      : <label className="pair-field"><span>3. Producer key</span><input className="app-input" type="password" autoComplete="current-password" value={key} onChange={event => setKey(event.target.value)} placeholder="Producer key" aria-label="Producer key" /><small>Only the first time. This phone remembers it.</small></label>}
    {error && <p className="pair-error" role="alert">{error}</p>}
    <button className="tv-button primary" type="submit" disabled={busy || code.length !== 4 || !key.trim()}>{busy ? 'Connecting…' : 'Connect TV'}</button>
  </form></main>;
}
