'use client';

import { useEffect, useRef, useState } from 'react';
import { QrCode, Users, Volume2 } from 'lucide-react';
import { songs } from '@/lib/demo-data';

export function StageExperience() {
  const player = useRef<HTMLIFrameElement>(null);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const playableSongs = songs.filter(song => song.youtubeId);
  const [nowPlaying, setNowPlaying] = useState(playableSongs[0]);
  useEffect(() => {
    setNowPlaying(playableSongs[Math.floor(Math.random() * playableSongs.length)]);
  }, []);
  const enableAudio = () => {
    player.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'unMute', args: [] }), 'https://www.youtube.com');
    player.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'playVideo', args: [] }), 'https://www.youtube.com');
    setAudioEnabled(true);
  };

  return <main className="stage-shell"><header className="stage-header"><a href="/" className="wordmark">MONEY <span>PULLUP!</span></a><div className="stage-event">Motion Sounds UK <i>LIVE</i></div><div className="stage-crowd"><Users /> 86 in the fete</div></header>
    <section className="stage-battle"><div className="stage-round"><span>Round 04 · Crowd battle</span><strong>00:18</strong></div><p className="stage-question">WHAT WE PULLING UP NEXT?</p><div className="stage-cloud">{songs.map((song, index) => <div key={song.id} className={index === 0 ? 'stage-leader' : ''} style={{ color: song.color, fontSize: `${1.2 + song.votes / 11}rem` }}><b>{song.title}</b><span>{song.votes}</span></div>)}</div><div className="stage-votes"><strong>74</strong><span>votes in<br />keep pulling</span></div>
      <div className="stage-player"><iframe ref={player} title={`Money Pullup playback: ${nowPlaying.title}`} src={`https://www.youtube.com/embed/${nowPlaying.youtubeId}?enablejsapi=1&autoplay=1&mute=0&controls=1&playsinline=1&rel=0`} allow="autoplay; encrypted-media; picture-in-picture" /><button onClick={enableAudio} className={audioEnabled ? 'audio-ready' : ''}><Volume2 /> {audioEnabled ? 'SHOW AUDIO ON' : 'ENABLE SHOW AUDIO'}</button></div>
    </section>
    <footer className="stage-footer"><div><small>Now playing · YouTube playback</small><strong>{nowPlaying.title} · {nowPlaying.artist}</strong></div><div className="stage-prize"><small>Tonight's top puller wins</small><strong>2 VIP tickets to Motion Sounds 2027</strong></div><div className="stage-qr"><QrCode /><span>Scan to join</span></div><div className="sponsor-bug">POWERED BY<br /><b>ISLAND WAVE</b></div></footer>
  </main>;
}
