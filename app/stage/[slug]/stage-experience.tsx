'use client';

import { useEffect, useRef, useState } from 'react';
import { Bot, Users, Volume2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { demoPlayers, songs } from '@/lib/demo-data';

export function StageExperience() {
  const player = useRef<{ playVideo: () => void; unMute: () => void; mute: () => void; loadVideoById: (id: string) => void } | null>(null);
  const audioEnabledRef = useRef(false);
  const liveVotesRef = useRef(songs.map(song => song.votes));
  const phaseRef = useRef<'voting' | 'winner'>('voting');
  const queueRef = useRef<(typeof songs)[number][]>([]);
  const nowPlayingRef = useRef(songs.find(song => song.youtubeId) ?? songs[0]);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const playableSongs = songs.filter(song => song.youtubeId);
  const [nowPlaying, setNowPlaying] = useState(playableSongs[0]);
  const [queue, setQueue] = useState<(typeof songs)[number][]>([]);
  const [secondsLeft, setSecondsLeft] = useState(18);
  const [round, setRound] = useState(4);
  const [phase, setPhase] = useState<'voting' | 'winner'>('voting');
  const [winner, setWinner] = useState<(typeof songs)[number] | null>(null);
  const [liveVotes, setLiveVotes] = useState(() => songs.map(song => song.votes));
  const [lastMove, setLastMove] = useState('Soca Sorcerer pulled Famalay');
  const startSong = (song: (typeof songs)[number]) => {
    const playable = song.youtubeId ? song : playableSongs[0];
    setNowPlaying(playable);
    nowPlayingRef.current = playable;
    player.current?.loadVideoById(playable.youtubeId ?? playableSongs[0].youtubeId!);
    audioEnabledRef.current ? player.current?.unMute() : player.current?.mute();
    player.current?.playVideo();
  };
  const playNextQueuedSong = () => {
    const [next, ...remaining] = queueRef.current;
    if (!next) return;
    queueRef.current = remaining;
    setQueue(remaining);
    startSong(next);
  };
  const addWinnerToQueue = (song: (typeof songs)[number]) => {
    if (!song.youtubeId || song.id === nowPlayingRef.current.id || queueRef.current.some(item => item.id === song.id)) return;
    const nextQueue = [...queueRef.current, song];
    queueRef.current = nextQueue;
    setQueue(nextQueue);
  };
  useEffect(() => {
    let cancelled = false;
    const createPlayer = () => {
      if (cancelled || !window.YT?.Player || player.current) return;
      player.current = new window.YT.Player('money-pullup-youtube', {
        videoId: nowPlayingRef.current.youtubeId,
        playerVars: { autoplay: 1, mute: 1, controls: 1, playsinline: 1, rel: 0 },
        events: {
          onReady: (event: { target: typeof player.current }) => { player.current = event.target; event.target?.mute(); event.target?.playVideo(); },
          onStateChange: (event: { data: number }) => { if (event.data === 0) playNextQueuedSong(); },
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
  }, []);
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft(current => {
        if (current <= 1) {
          if (phaseRef.current === 'voting') {
            const winningIndex = liveVotesRef.current.indexOf(Math.max(...liveVotesRef.current));
            const winningSong = songs[winningIndex];
            setWinner(winningSong);
            setPhase('winner');
            phaseRef.current = 'winner';
            addWinnerToQueue(winningSong);
            return 7;
          }
          const freshVotes = songs.map(song => Math.max(1, Math.round(song.votes * .45)));
          liveVotesRef.current = freshVotes;
          setLiveVotes(freshVotes);
          setWinner(null);
          setPhase('voting');
          phaseRef.current = 'voting';
          setRound(value => value + 1);
          return 25;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    const activity = window.setInterval(() => {
      if (phaseRef.current !== 'voting') return;
      const playerIndex = Math.floor(Math.random() * demoPlayers.length);
      const playableIndexes = songs.map((song, index) => song.youtubeId ? index : -1).filter(index => index >= 0);
      const songIndex = playableIndexes[Math.floor(Math.random() * playableIndexes.length)];
      setLiveVotes(current => {
        const next = current.map((value, index) => index === songIndex ? value + 1 : value);
        liveVotesRef.current = next;
        return next;
      });
      setLastMove(`${demoPlayers[playerIndex].name} pulled ${songs[songIndex].title}`);
    }, 2400);
    return () => window.clearInterval(activity);
  }, []);
  const leaderIndex = liveVotes.indexOf(Math.max(...liveVotes));
  const voteTotal = liveVotes.reduce((total, value) => total + value, 0);
  const clock = `00:${String(secondsLeft).padStart(2, '0')}`;
  const enableAudio = () => {
    player.current?.unMute();
    player.current?.playVideo();
    setAudioEnabled(true);
    audioEnabledRef.current = true;
  };

  return <main className="stage-shell"><header className="stage-header"><a href="/" className="wordmark">MONEY <span>PULLUP!</span></a><div className="stage-event">Motion Sounds UK <i>LIVE</i></div><div className="stage-crowd"><Users /> 4 players live</div></header>
    <section className="stage-battle"><div className="stage-round"><span>Round {String(round).padStart(2, '0')} · {phase === 'voting' ? 'Voting closes in' : 'Next round in'}</span><strong aria-label={`${secondsLeft} seconds remaining`}>{clock}<small>SECONDS</small></strong></div><p className="stage-question">{phase === 'voting' ? 'WHAT WE PULLING UP NEXT?' : 'THE CROWD HAS SPOKEN'}</p><div className="stage-cloud">{songs.map((song, index) => <div key={song.id} className={index === leaderIndex ? 'stage-leader' : ''} style={{ color: song.color, fontSize: `${1.2 + liveVotes[index] / 11}rem` }}><b>{song.title}</b><span>{liveVotes[index]}</span></div>)}</div><div className="stage-votes"><strong>{voteTotal}</strong><span>votes in<br />{phase === 'voting' ? 'keep pulling' : 'round closed'}</span></div>
      {phase === 'winner' && winner && <div className="stage-winner" role="status" aria-live="assertive"><span>WINNING PULL</span><h2 style={{ color: winner.color }}>{winner.title}</h2><p>{winner.artist}</p><strong>{winner.id === nowPlaying.id ? 'KEEPS PLAYING' : 'ADDED TO UP NEXT'}</strong></div>}
      <div className="stage-demo-players"><div className="demo-label"><Bot /> Demo players are keeping this round alive</div><div className="demo-row">{demoPlayers.map(player => <div key={player.name} className="demo-player"><i style={{ background: player.color }}>{player.initials}</i><span>{player.name}<small>DEMO</small></span></div>)}</div><p key={lastMove}>{lastMove}</p></div>
      <div className="stage-player"><div id="money-pullup-youtube" title={`Money Pullup playback: ${nowPlaying.title}`} /><button onClick={enableAudio} className={audioEnabled ? 'audio-ready' : ''}><Volume2 /> {audioEnabled ? 'SHOW AUDIO ON' : 'TAP ONCE FOR SHOW AUDIO'}</button></div>
    </section>
    <footer className="stage-footer"><div><small>Now playing · Full track</small><strong>{nowPlaying.title} · {nowPlaying.artist}</strong></div><div className="stage-prize stage-queue"><small>Up next · Crowd-built playlist</small><strong>{queue.length ? queue.map(song => song.title).join('  ·  ') : 'The next winning pull will be added here'}</strong></div><div className="stage-qr"><div className="qr-code"><QRCodeSVG value="https://money-pullup.dupesdidit.chatgpt.site/join/motion-sounds-2026" size={144} level="H" marginSize={2} bgColor="#ffffff" fgColor="#0b0914" title="Scan to join the Money Pull Up lobby" /></div><span><b>SCAN TO JOIN</b><small>Point your camera here</small></span></div><div className="sponsor-bug">POWERED BY<br /><b>ISLAND WAVE</b></div></footer>
  </main>;
}

declare global {
  interface Window {
    YT?: {
      Player: new (id: string, options: { videoId?: string; playerVars?: Record<string, number>; events?: { onReady?: (event: { target: StageExperiencePlayer }) => void; onStateChange?: (event: { data: number }) => void } }) => StageExperiencePlayer;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

type StageExperiencePlayer = { playVideo: () => void; unMute: () => void; mute: () => void; loadVideoById: (id: string) => void };
