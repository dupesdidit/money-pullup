'use client';

import { useEffect, useState } from 'react';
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

  useEffect(() => {
    const fromUrl = new URL(window.location.href).searchParams.get('code');
    if (fromUrl) setCode(fromUrl.toUpperCase());
    // Start on a venue this phone already has the key for.
    const known = venues.find(venue => window.localStorage.getItem(keyFor(venue.slug)));
    if (known) setSlug(known.slug);
  }, []);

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

  if (done) return <main className="pair-shell"><section className="pair-card"><p className="tv-kicker">TV connected</p><h1>Look at the TV 📺</h1><p>It’s opening the <b>{done}</b> Main Stage now. If the TV asks, press <b>OK</b> on the remote to turn the sound on.</p><button className="tv-button" onClick={() => { setDone(''); setCode(''); }}>Connect another TV</button></section></main>;

  return <main className="pair-shell"><form className="pair-card" onSubmit={event => { event.preventDefault(); void connect(); }}>
    <p className="tv-kicker">Money Pullup!</p>
    <h1>Connect a TV</h1>
    <label className="pair-field"><span>1. Type the code on the TV</span><input className="app-input pair-code" value={code} onChange={event => setCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4))} placeholder="ABCD" autoCapitalize="characters" autoComplete="off" inputMode="text" aria-label="TV code" /></label>
    <div className="pair-field"><span>2. Pick the venue</span><div className="pair-venues">{venues.map(venue => <button type="button" key={venue.slug} className={venue.slug === slug ? 'active' : ''} onClick={() => setSlug(venue.slug)}>{venue.name}</button>)}</div></div>
    {savedKey ? <p className="pair-ok">✓ This phone already has the producer key for this venue.</p>
      : <label className="pair-field"><span>3. Producer key</span><input className="app-input" type="password" autoComplete="current-password" value={key} onChange={event => setKey(event.target.value)} placeholder="Producer key" aria-label="Producer key" /><small>Only the first time. This phone remembers it.</small></label>}
    {error && <p className="pair-error" role="alert">{error}</p>}
    <button className="tv-button primary" type="submit" disabled={busy || code.length !== 4 || !key.trim()}>{busy ? 'Connecting…' : 'Connect TV'}</button>
  </form></main>;
}
