import Link from 'next/link';
import { QrCode, Users } from 'lucide-react';
import { songs } from '@/lib/demo-data';

export default function StagePage() {
  return <main className="stage-shell"><header className="stage-header"><Link href="/" className="wordmark">MONEY <span>PULLUP!</span></Link><div className="stage-event">Motion Sounds UK <i>LIVE</i></div><div className="stage-crowd"><Users /> 86 in the fete</div></header>
    <section className="stage-battle"><div className="stage-round"><span>Round 04 · Crowd battle</span><strong>00:18</strong></div><p className="stage-question">WHAT WE PULLING UP NEXT?</p><div className="stage-cloud">{songs.map((song, index) => <div key={song.id} className={index === 0 ? 'stage-leader' : ''} style={{ color: song.color, fontSize: `${1.2 + song.votes / 11}rem` }}><b>{song.title}</b><span>{song.votes}</span></div>)}</div><div className="stage-votes"><strong>74</strong><span>votes in<br />keep pulling</span></div></section>
    <footer className="stage-footer"><div><small>Now playing</small><strong>Hard Fete · Bunji Garlin</strong></div><div className="stage-prize"><small>Tonight's top puller wins</small><strong>2 VIP tickets to Motion Sounds 2027</strong></div><div className="stage-qr"><QrCode /><span>Scan to join</span></div><div className="sponsor-bug">POWERED BY<br /><b>ISLAND WAVE</b></div></footer>
  </main>;
}
