'use client';

import { useEffect, useRef, useState } from 'react';
import { Bot, KeyRound, Play, Users, Volume2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { clock, partyFetch, useParty } from '@/lib/party-client';

const colors = ['#ccff35', '#ff7033', '#a98fff', '#58d8ff', '#ff5ca8'];
type YouTubePlayer = { playVideo: () => void; unMute: () => void; mute: () => void; loadVideoById: (id: string) => void; getVideoData?: () => { video_id?: string }; getDuration?: () => number };

/** The producer key lets this screen report "song finished" so the show moves on. It arrives once via ?key= and is kept on this device. */
function useStageKey(slug: string) {
  const [key, setKey] = useState('');
  useEffect(() => {
    const storageKey = `money-pullup:${slug}:producer-key`;
    const url = new URL(window.location.href);
    const fromUrl = url.searchParams.get('key');
    if (fromUrl) {
      window.localStorage.setItem(storageKey, fromUrl);
      url.searchParams.delete('key');
      window.history.replaceState(null, '', url.toString());
    }
    setKey(fromUrl ?? window.localStorage.getItem(storageKey) ?? '');
  }, [slug]);
  return key;
}

export function StageExperience({ slug }: { slug: string }) {
  const player = useRef<YouTubePlayer | null>(null);
  const audioEnabledRef = useRef(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [joinUrl, setJoinUrl] = useState('');
  const key = useStageKey(slug);
  const party = useParty(slug);
  const { state, playing: current } = party;
  const currentRef = useRef(current);
  currentRef.current = current;
  const keyRef = useRef(key);
  keyRef.current = key;
  const ended = state?.event.status === 'ENDED';
  const paused = state ? !state.event.autopilot && !ended : false;

  useEffect(() => { setJoinUrl(`${window.location.origin}/join/${slug}`); }, [slug]);

  const report = async (action: 'song-ended' | 'song-error') => {
    const song = currentRef.current;
    if (!song || !keyRef.current) return;
    const result = await partyFetch(slug, { body: { action, songId: song.id, key: keyRef.current } });
    if (result.state) party.accept(result.state);
  };

  useEffect(() => {
    let cancelled = false;
    const createPlayer = () => {
      if (cancelled || !window.YT?.Player || player.current || !current?.youtubeId) return;
      player.current = new window.YT.Player('money-pullup-youtube', {
        videoId: current.youtubeId,
        playerVars: { autoplay: 1, mute: 1, controls: 1, playsinline: 1, rel: 0 },
        events: {
          onReady: event => { player.current = event.target; if (audioEnabledRef.current) event.target.unMute(); else event.target.mute(); event.target.playVideo(); },
          onStateChange: event => { if (event.data === 0) void report('song-ended'); },
          onError: () => { void report('song-error'); },
        },
      });
    };
    if (window.YT?.Player) createPlayer();
    else {
      window.onYouTubeIframeAPIReady = createPlayer;
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(script);
      }
    }
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.youtubeId]);

  useEffect(() => {
    if (!current?.youtubeId || !player.current?.loadVideoById) return;
    if (player.current.getVideoData?.().video_id === current.youtubeId) return;
    player.current.loadVideoById(current.youtubeId);
    if (audioEnabledRef.current) player.current.unMute(); else player.current.mute();
    player.current.playVideo();
  }, [current?.youtubeId]);

  // Check in every 10 seconds so the server knows this screen is playing the whole song (and how long it is).
  useEffect(() => {
    if (!key) return;
    const beat = () => {
      const song = currentRef.current;
      const duration = player.current?.getVideoData?.().video_id === song?.youtubeId ? player.current?.getDuration?.() : undefined;
      void partyFetch(slug, { body: { action: 'stage-progress', key: keyRef.current, songId: song?.id, amount: duration ?? 0 } });
    };
    beat();
    const timer = window.setInterval(beat, 10_000);
    return () => window.clearInterval(timer);
  }, [key, slug]);

  const enableAudio = () => {
    audioEnabledRef.current = true;
    setAudioEnabled(true);
    player.current?.unMute();
    player.current?.playVideo();
  };

  // TV remotes: the big start button has focus, and OK/Enter anywhere also starts the sound
  // (browsers only allow sound after a press). Keep focus on it even if the video grabs it.
  const startRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (audioEnabled) return;
    const focus = () => { if (!audioEnabledRef.current) startRef.current?.focus(); };
    focus();
    const timer = window.setInterval(focus, 1500);
    const onKey = (event: KeyboardEvent) => { if (['Enter', ' ', 'MediaPlayPause', 'MediaPlay'].includes(event.key) || event.keyCode === 23) { event.preventDefault(); enableAudio(); } };
    window.addEventListener('keydown', onKey);
    return () => { window.clearInterval(timer); window.removeEventListener('keydown', onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioEnabled]);

  // Keep a TV or laptop screen from going to sleep during the show (where the browser allows it).
  useEffect(() => {
    type Lock = { release: () => Promise<void> };
    const wakeLock = (navigator as Navigator & { wakeLock?: { request: (type: 'screen') => Promise<Lock> } }).wakeLock;
    if (!wakeLock) return;
    let lock: Lock | null = null;
    const grab = () => { if (document.visibilityState === 'visible') wakeLock.request('screen').then(value => { lock = value; }).catch(() => undefined); };
    grab();
    document.addEventListener('visibilitychange', grab);
    return () => { document.removeEventListener('visibilitychange', grab); void lock?.release().catch(() => undefined); };
  }, []);

  const leaderId = state?.songs[0]?.id;
  const visiblePlayers = state?.players ?? [];
  const between = Boolean(state && !state.round.id && !ended);
  const roundLabel = ended ? 'Show ended' : between ? 'Next battle opens after this song' : paused ? 'Paused by the host' : `Round ${String(state?.round.number ?? 1).padStart(2, '0')} · Voting closes in`;

  return <main className="stage-shell"><header className="stage-header"><a href="/" className="wordmark">MONEY <span>PULLUP!</span></a><div className="stage-event">{state?.event.name ?? ''} <i>{party.offline ? 'RECONNECTING' : ended ? 'ENDED' : 'LIVE'}</i></div><div className="stage-crowd"><Users /> {visiblePlayers.length} players live</div></header>
    <section className="stage-battle"><div className="stage-round"><span>{roundLabel}</span><strong>{ended || paused || between ? '--:--' : clock(party.secondsLeft)}<small>{ended || paused || between ? '' : 'LEFT'}</small></strong></div><p className="stage-question">{ended ? 'THANKS FOR PULLING UP!' : 'PICK THE NEXT SONG YOU WANT TO HEAR'}</p>
      <div className="stage-cloud">{state?.songs.map((song, index) => <div key={song.id} className={song.id === leaderId ? 'stage-leader' : ''} style={{ color: colors[index % colors.length], fontSize: `${Math.min(5.5, 1.2 + Number(song.pull ?? 0) / 9)}rem` }}><b>{song.title}</b><span>{Number(song.pull ?? 0)}</span></div>)}</div>
      <div className="stage-votes"><strong>{state?.totals.votes ?? 0}</strong><span>votes in · {state?.totals.pull ?? 0} total<br />scan to pick on your phone</span></div>
      <div className="stage-demo-players"><div className="demo-label"><Bot /> {(state?.totals.realPlayers ?? 0) < 4 ? 'Demo players fill empty seats' : 'The crowd'}</div><div className="demo-row">{visiblePlayers.slice(0, 8).map(person => <div key={person.id} className="demo-player"><i style={{ background: colors[person.id.length % colors.length] }}>{person.displayName.split(' ').map(word => word[0]).join('').slice(0, 2)}</i><span>{person.displayName}<small>{person.isDemo ? 'DEMO' : `${person.score} PTS`}</small></span></div>)}</div></div>
      {party.winnerVisible && state?.lastWinner && <div className="stage-winner" role="status" aria-live="assertive"><span>WINNING PULL</span><h2>{state.lastWinner.title}</h2><p>{state.lastWinner.artist}</p><strong>ADDED TO UP NEXT</strong></div>}
      <div className="stage-player"><div id="money-pullup-youtube" title={`Money Pullup playback: ${current?.title ?? 'loading'}`} /><button onClick={enableAudio} tabIndex={audioEnabled ? 0 : -1} className={audioEnabled ? 'audio-ready' : ''}><Volume2 /> {audioEnabled ? 'SHOW AUDIO ON' : 'SOUND IS OFF'}</button>{!key && <p className="stage-key-warning"><KeyRound /> Open this screen from the producer dashboard so finished songs move the show on.</p>}</div>
    </section>
    {!audioEnabled && !ended && <div className="stage-start" role="dialog" aria-label="Start the music"><button ref={startRef} autoFocus onClick={enableAudio}><Play /> Start the music</button><p>Press <b>OK</b> on the remote, or click.<br /><small>The TV needs one press before it’s allowed to play sound.</small></p></div>}
    <footer className="stage-footer"><div><small>Now playing</small><strong>{current ? `${current.title} · ${current.artist}` : 'Waiting for the first winner…'}</strong></div><div className="stage-prize stage-queue"><small>Up next · Crowd-built playlist</small><strong>{party.upNext.length ? party.upNext.map(song => song.title).join(' · ') : 'The next winning pull will be added here'}</strong></div><div className="stage-qr"><div className="qr-code">{joinUrl && <QRCodeSVG value={joinUrl} size={144} level="H" marginSize={2} bgColor="#ffffff" fgColor="#0b0914" title="Scan to join the Money Pullup lobby" />}</div><span><b>SCAN TO JOIN</b><small>Nothing to download</small></span></div><div className="sponsor-bug">POWERED BY<br /><b>ISLAND WAVE</b></div></footer>
  </main>;
}

declare global {
  interface Window {
    YT?: { Player: new (id: string, options: { videoId?: string; playerVars?: Record<string, number>; events?: { onReady?: (event: { target: YouTubePlayer }) => void; onStateChange?: (event: { data: number }) => void; onError?: (event: { data: number }) => void } }) => YouTubePlayer };
    onYouTubeIframeAPIReady?: () => void;
  }
}
