'use client';

import { useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { venues } from '@/lib/venues';

// The smart-TV front door. Open /tv once in the TV's browser (and bookmark it):
// - a TV that is already connected counts down and opens its Main Stage;
// - a new TV shows a short code that the producer types on their phone at /pair.

const TV_SLUG = 'money-pullup:tv-slug';
const keyFor = (slug: string) => `money-pullup:${slug}:producer-key`;
const venueName = (slug: string) => venues.find(venue => venue.slug === slug)?.name ?? slug;

function randomSecret() {
  return Array.from(crypto.getRandomValues(new Uint8Array(24)), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function tvApi(body: Record<string, unknown>) {
  const response = await fetch('/api/tv', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return response.json() as Promise<{ code?: string; expired?: boolean; waiting?: boolean; slug?: string; key?: string; venueName?: string; error?: string }>;
}

export function TvSetup() {
  const [saved, setSaved] = useState<string | null>(null);
  const [mode, setMode] = useState<'loading' | 'resume' | 'pair' | 'connected'>('loading');
  const [seconds, setSeconds] = useState(8);
  const [code, setCode] = useState('');
  const [origin, setOrigin] = useState('');
  const [problem, setProblem] = useState('');
  const startRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
    const slug = window.localStorage.getItem(TV_SLUG);
    if (slug && venues.some(venue => venue.slug === slug) && window.localStorage.getItem(keyFor(slug))) { setSaved(slug); setMode('resume'); }
    else setMode('pair');
  }, []);

  // Already connected: count down, then open the stage. OK on the remote starts it now.
  useEffect(() => {
    if (mode !== 'resume' || !saved) return;
    startRef.current?.focus();
    if (seconds <= 0) { window.location.href = `/stage/${saved}`; return; }
    const timer = window.setTimeout(() => setSeconds(value => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [mode, saved, seconds]);

  // New TV: get a code, then check every 2 seconds whether a phone has connected it.
  useEffect(() => {
    if (mode !== 'pair') return;
    let cancelled = false;
    let timer = 0;
    let secret = '';
    let current = '';
    const fresh = async () => {
      secret = randomSecret();
      const result = await tvApi({ action: 'create', secret }).catch(() => ({ error: 'offline' }) as { code?: string; error?: string });
      if (cancelled) return;
      if (!result.code) { setProblem('Can’t reach the internet. Retrying…'); timer = window.setTimeout(fresh, 4000); return; }
      setProblem('');
      current = result.code;
      setCode(result.code);
      timer = window.setTimeout(check, 2000);
    };
    const check = async () => {
      const result = await tvApi({ action: 'status', code: current, secret }).catch(() => ({ waiting: true }) as { waiting?: boolean; expired?: boolean; slug?: string; key?: string });
      if (cancelled) return;
      if (result.slug && result.key) {
        window.localStorage.setItem(keyFor(result.slug), result.key);
        window.localStorage.setItem(TV_SLUG, result.slug);
        setSaved(result.slug);
        setMode('connected');
        window.setTimeout(() => { window.location.href = `/stage/${result.slug}`; }, 2500);
        return;
      }
      if (result.expired) { void fresh(); return; }
      timer = window.setTimeout(check, 2000);
    };
    void fresh();
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [mode]);

  const pairUrl = origin && code ? `${origin}/pair?code=${code}` : '';

  return <main className="tv-shell">
    <header className="tv-brand">MONEY <span>PULLUP!</span><small>TV setup</small></header>
    {mode === 'resume' && saved && <section className="tv-card">
      <p className="tv-kicker">This TV is set up for</p>
      <h1>{venueName(saved)}</h1>
      <p className="tv-lead">Starting the show in <b>{seconds}</b>…</p>
      <div className="tv-actions">
        <button ref={startRef} autoFocus className="tv-button primary" onClick={() => { window.location.href = `/stage/${saved}`; }}>Start the show now</button>
        <button className="tv-button" onClick={() => { window.localStorage.removeItem(TV_SLUG); setSaved(null); setMode('pair'); }}>Use a different venue</button>
      </div>
      <p className="tv-hint">Use the arrows on your remote, then press OK.</p>
    </section>}
    {mode === 'pair' && <section className="tv-card tv-pair">
      <div>
        <p className="tv-kicker">Connect this TV</p>
        <h1>Your TV code</h1>
        <div className="tv-code" aria-label={`TV code ${code.split('').join(' ')}`}>{code ? code.split('').map((letter, index) => <span key={index}>{letter}</span>) : <span className="tv-code-loading">····</span>}</div>
        <ol className="tv-steps">
          <li><b>1</b><span>On the <b>producer’s phone</b>, scan the QR code.<br /><small>Or open <b>{origin.replace(/^https?:\/\//, '')}/pair</b>. On the same Wi-Fi, this TV shows up by itself.</small></span></li>
          <li><b>2</b><span>Pick the venue. Tap <b>Connect TV</b>.</span></li>
          <li><b>3</b><span>This TV starts the show by itself. You only do this once.</span></li>
        </ol>
        {problem && <p className="tv-problem">{problem}</p>}
      </div>
      <div className="tv-qr">{pairUrl && <QRCodeSVG value={pairUrl} size={260} level="M" marginSize={2} bgColor="#ffffff" fgColor="#0b0914" title="Scan with the producer’s phone to connect this TV" />}<span>Scan with the producer’s phone</span></div>
    </section>}
    {mode === 'connected' && saved && <section className="tv-card"><p className="tv-kicker">Connected!</p><h1>{venueName(saved)}</h1><p className="tv-lead">Opening the Main Stage…</p></section>}
  </main>;
}
