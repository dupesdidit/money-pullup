'use client';

import { useEffect, useRef, useState } from 'react';
import { Bot, Users, Volume2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import type { PartyState } from '@/lib/party-types';

const slug = 'motion-sounds-2026';
const colors = ['#ccff35', '#ff7033', '#a98fff', '#58d8ff', '#ff5ca8'];
type YouTubePlayer = { playVideo: () => void; unMute: () => void; mute: () => void; loadVideoById: (id: string) => void; getVideoData?: () => { video_id?: string } };

export function StageExperience() {
  const player = useRef<YouTubePlayer | null>(null);
  const audioEnabledRef = useRef(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [state, setState] = useState<PartyState | null>(null);
  const [tick, setTick] = useState(Date.now());
  const current = state?.queue.find(song => song.status === 'PLAYING') ?? state?.queue[0];
  const upNext = state?.queue.filter(song => song.status === 'QUEUED') ?? [];
  const secondsLeft = Math.max(0, Math.ceil(((state?.round.votingEndsAt ?? tick) - tick) / 1000));
  const winnerVisible = Boolean(state?.lastWinner && tick - Number(state.lastWinner.resolvedAt) < 7000);

  const refresh = async () => {
    const response = await fetch(`/api/events/${slug}`, { cache: 'no-store' });
    if (response.ok) setState(await response.json());
  };

  useEffect(() => {
    refresh();
    const polling = window.setInterval(refresh, 1800);
    const clock = window.setInterval(() => setTick(Date.now()), 250);
    return () => { window.clearInterval(polling); window.clearInterval(clock); };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const createPlayer = () => {
      if (cancelled || !window.YT?.Player || player.current || !current?.youtubeId) return;
      player.current = new window.YT.Player('money-pullup-youtube', {
        videoId: current.youtubeId,
        playerVars: { autoplay: 1, mute: 1, controls: 1, playsinline: 1, rel: 0 },
        events: {
          onReady: event => { player.current = event.target; event.target.mute(); event.target.playVideo(); },
          onStateChange: async event => {
            if (event.data !== 0 || !current) return;
            await fetch(`/api/events/${slug}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'song-ended', songId: current.id }) });
            await refresh();
          },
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
  }, [current?.youtubeId]);

  useEffect(() => {
    if (!current?.youtubeId || !player.current) return;
    if (player.current.getVideoData?.().video_id === current.youtubeId) return;
    player.current.loadVideoById(current.youtubeId);
    audioEnabledRef.current ? player.current.unMute() : player.current.mute();
    player.current.playVideo();
  }, [current?.youtubeId]);

  const enableAudio = () => {
    audioEnabledRef.current = true;
    setAudioEnabled(true);
    player.current?.unMute();
    player.current?.playVideo();
  };

  const leaderId = state?.songs[0]?.id;
  const voteTotal = state?.songs.reduce((total, song) => total + Number(song.votes ?? 0), 0) ?? 0;
  const visiblePlayers = state?.players ?? [];

  return <main className="stage-shell"><header className="stage-header"><a href="/" className="wordmark">MONEY <span>PULLUP!</span></a><div className="stage-event">Motion Sounds UK <i>LIVE</i></div><div className="stage-crowd"><Users /> {visiblePlayers.length} players live</div></header>
    <section className="stage-battle"><div className="stage-round"><span>Round {String(state?.round.number ?? 1).padStart(2, '0')} · Voting closes in</span><strong>{`00:${String(secondsLeft).padStart(2, '0')}`}<small>SECONDS</small></strong></div><p className="stage-question">WHAT WE PULLING UP NEXT?</p>
      <div className="stage-cloud">{state?.songs.map((song, index) => <div key={song.id} className={song.id === leaderId ? 'stage-leader' : ''} style={{ color: colors[index % colors.length], fontSize: `${1.2 + (Number(song.votes ?? 0) + Number(song.boostPower ?? 0)) / 3}rem` }}><b>{song.title}</b><span>{Number(song.votes ?? 0) + Number(song.boostPower ?? 0)}</span></div>)}</div>
      <div className="stage-votes"><strong>{voteTotal}</strong><span>votes in<br />keep pulling</span></div>
      <div className="stage-demo-players"><div className="demo-label"><Bot /> Demo players fill empty seats</div><div className="demo-row">{visiblePlayers.map(person => <div key={person.id} className="demo-player"><i style={{ background: colors[person.id.length % colors.length] }}>{person.displayName.split(' ').map(word => word[0]).join('').slice(0, 2)}</i><span>{person.displayName}<small>{person.isDemo ? 'DEMO' : `${person.coinBalance} COINS`}</small></span></div>)}</div></div>
      {winnerVisible && state?.lastWinner && <div className="stage-winner" role="status" aria-live="assertive"><span>WINNING PULL</span><h2>{state.lastWinner.title}</h2><p>{state.lastWinner.artist}</p><strong>ADDED TO UP NEXT</strong></div>}
      <div className="stage-player"><div id="money-pullup-youtube" title={`Money Pull Up playback: ${current?.title ?? 'loading'}`} /><button onClick={enableAudio} className={audioEnabled ? 'audio-ready' : ''}><Volume2 /> {audioEnabled ? 'SHOW AUDIO ON' : 'TAP ONCE FOR SHOW AUDIO'}</button></div>
    </section>
    <footer className="stage-footer"><div><small>Now playing · Full track</small><strong>{current ? `${current.title} · ${current.artist}` : 'Loading the party playlist…'}</strong></div><div className="stage-prize stage-queue"><small>Up next · Crowd-built playlist</small><strong>{upNext.length ? upNext.map(song => song.title).join(' · ') : 'The next winning pull will be added here'}</strong></div><div className="stage-qr"><div className="qr-code"><QRCodeSVG value={`https://money-pullup.dupesdidit.chatgpt.site/join/${slug}`} size={144} level="H" marginSize={2} bgColor="#ffffff" fgColor="#0b0914" title="Scan to join the Money Pull Up lobby" /></div><span><b>SCAN TO JOIN</b><small>Nothing to download</small></span></div><div className="sponsor-bug">POWERED BY<br /><b>ISLAND WAVE</b></div></footer>
  </main>;
}

declare global {
  interface Window {
    YT?: { Player: new (id: string, options: { videoId?: string; playerVars?: Record<string, number>; events?: { onReady?: (event: { target: YouTubePlayer }) => void; onStateChange?: (event: { data: number }) => void } }) => YouTubePlayer };
    onYouTubeIframeAPIReady?: () => void;
  }
}
