'use client';

// Tiny synthesized sound effects for the phone, so players hear that their
// tap landed. Built with Web Audio (no files to download). Browsers only allow
// sound after a tap, so the first tap on the page unlocks it.

export type Sfx = 'tap' | 'locked' | 'switch' | 'boost' | 'pickAdd' | 'pickRemove' | 'win' | 'calledIt' | 'lose' | 'tick' | 'error';

const MUTE_KEY = 'money-pullup:sfx-muted';
let ctx: AudioContext | null = null;

export const isMuted = () => typeof window !== 'undefined' && window.localStorage.getItem(MUTE_KEY) === '1';
export const setMuted = (muted: boolean) => window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');

function audio() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** One enveloped note. */
function tone(ac: AudioContext, { freq, to, start = 0, dur = 0.12, type = 'sine', gain = 0.18 }: { freq: number; to?: number; start?: number; dur?: number; type?: OscillatorType; gain?: number }) {
  const t = ac.currentTime + start;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.008);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function play(sound: Sfx) {
  if (isMuted()) return;
  const ac = audio();
  if (!ac) return;
  switch (sound) {
    case 'tap': // instant click under the finger
      tone(ac, { freq: 900, to: 600, dur: 0.05, type: 'triangle', gain: 0.12 });
      break;
    case 'locked': // vote counted: bright rising two-note "ding-ding"
      tone(ac, { freq: 880, dur: 0.1, type: 'square', gain: 0.07 });
      tone(ac, { freq: 1320, start: 0.08, dur: 0.18, type: 'square', gain: 0.07 });
      tone(ac, { freq: 1760, start: 0.08, dur: 0.22, gain: 0.08 });
      break;
    case 'switch':
      tone(ac, { freq: 660, to: 990, dur: 0.12, type: 'triangle', gain: 0.12 });
      break;
    case 'boost': // whoosh up + sparkle
      tone(ac, { freq: 180, to: 1400, dur: 0.35, type: 'sawtooth', gain: 0.06 });
      tone(ac, { freq: 2093, start: 0.3, dur: 0.15, gain: 0.08 });
      tone(ac, { freq: 2637, start: 0.38, dur: 0.2, gain: 0.07 });
      break;
    case 'pickAdd': // pluck
      tone(ac, { freq: 523, dur: 0.09, type: 'triangle', gain: 0.14 });
      tone(ac, { freq: 784, start: 0.06, dur: 0.14, type: 'triangle', gain: 0.12 });
      break;
    case 'pickRemove':
      tone(ac, { freq: 600, to: 300, dur: 0.12, type: 'triangle', gain: 0.1 });
      break;
    case 'win': // little fanfare
      [523, 659, 784, 1047].forEach((freq, i) => tone(ac, { freq, start: i * 0.09, dur: 0.18, type: 'square', gain: 0.06 }));
      tone(ac, { freq: 1047, start: 0.36, dur: 0.45, gain: 0.1 });
      break;
    case 'calledIt': // airhorn-ish
      [0, 0.18, 0.36].forEach(start => { tone(ac, { freq: 466, start, dur: 0.15, type: 'sawtooth', gain: 0.07 }); tone(ac, { freq: 587, start, dur: 0.15, type: 'sawtooth', gain: 0.05 }); });
      break;
    case 'lose': // soft "aww"
      tone(ac, { freq: 392, to: 262, dur: 0.4, type: 'triangle', gain: 0.1 });
      break;
    case 'tick': // last-seconds countdown
      tone(ac, { freq: 1200, dur: 0.03, type: 'square', gain: 0.04 });
      break;
    case 'error':
      tone(ac, { freq: 220, dur: 0.15, type: 'square', gain: 0.06 });
      tone(ac, { freq: 180, start: 0.12, dur: 0.18, type: 'square', gain: 0.06 });
      break;
  }
}
