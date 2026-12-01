import { TvRedirect } from './tv-redirect';
import { ArrowUpRight, Headphones, Radio, Smartphone, Users } from 'lucide-react';

const surfaces = [
  { eyebrow: 'Join the crowd', title: 'Audience', copy: 'Pick a name, request tunes, and pull for what plays next.', href: '/join/motion-sounds-2026', icon: Smartphone, tone: 'lime' },
  { eyebrow: 'Venue display', title: 'Main stage', copy: 'Watch the live battle, countdown, and winner reveal.', href: '/stage/motion-sounds-2026', icon: Radio, tone: 'orange' },
  { eyebrow: 'Run the show', title: 'Producer', copy: 'Control Autopilot, playback, sponsors, and show health.', href: '/producer/motion-sounds-2026', icon: Headphones, tone: 'violet' },
] as const;

export default function Home() {
  return (
    <main className="launch-shell">
      <TvRedirect />
      <a href="/tv" className="tv-entry">📺 On a TV? Press OK here to set up the show</a>
      <header className="site-header">
        <a href="/" className="wordmark" aria-label="Money Pullup home">MONEY <span>PULLUP!</span></a>
        <div className="event-pill"><span className="live-dot" /> Motion Sounds UK · Live demo</div>
      </header>
      <section className="launch-hero">
        <div className="hero-copy">
          <p className="kicker">Crowd-controlled music</p>
          <h1>THE ROOM<br />RUNS THE <em>RIDDIM.</em></h1>
          <p className="hero-description">Request it. Pull for it. Watch the battle. The winning tune plays next—no switch-up.</p>
          <div className="crowd-status">
            <span className="avatar-stack"><i>SG</i><i>RR</i><i>DD</i></span>
            <span><strong>86 people</strong> are in the session</span>
          </div>
        </div>
        <div className="battle-preview" aria-label="Current live vote preview">
          <div className="preview-topline"><span>Round 04 · Live battle</span><strong>00:18</strong></div>
          <div className="sound-ring sound-ring-one" /><div className="sound-ring sound-ring-two" />
          <div className="battle-words"><span className="word-leading">Famalay</span><span>Like Glue</span><span>Big People Party</span><span>Jerusalema</span><span>Soca Kingdom</span></div>
          <div className="preview-footer"><Users size={16} /> 74 votes locked in</div>
        </div>
      </section>
      <section className="surface-grid" aria-labelledby="choose-view">
        <div className="section-heading"><p className="kicker">Pilot control room</p><h2 id="choose-view">Choose your view</h2></div>
        <div className="surface-cards">
          {surfaces.map(({ eyebrow, title, copy, href, icon: Icon, tone }) => (
            <a key={title} href={href} className={`surface-card tone-${tone}`}>
              <div className="surface-icon"><Icon /></div><p>{eyebrow}</p><h3>{title}</h3><span>{copy}</span>
              <span className="surface-action">Open view <ArrowUpRight /></span>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
