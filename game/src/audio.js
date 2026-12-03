// Compoundry — all sound is synthesized with WebAudio: no audio files,
// no network. A small helper plays short tones; the game calls the
// named effects (forge, fizzle, tier, win, lose, click, hint).
let ctx = null;

function ac() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, at, dur, type, vol) {
  const c = ac();
  if (!c) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime + at);
  gain.gain.setValueAtTime(0.0001, c.currentTime + at);
  gain.gain.exponentialRampToValueAtTime(vol, c.currentTime + at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + at + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(c.currentTime + at);
  osc.stop(c.currentTime + at + dur + 0.05);
}

export const sfx = {
  click() { tone(660, 0, 0.07, 'triangle', 0.08); },
  forge() {
    // A rising major arpeggio: the metal takes the word.
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.07, 0.22, 'triangle', 0.12));
  },
  fizzle() {
    // A falling buzz: the pair is not a word.
    tone(220, 0, 0.25, 'sawtooth', 0.05);
    tone(155, 0.12, 0.3, 'sawtooth', 0.05);
  },
  tier() {
    [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.06, 0.25, 'square', 0.05));
  },
  hint() { tone(880, 0, 0.12, 'sine', 0.1); tone(1174.66, 0.09, 0.18, 'sine', 0.1); },
  win() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, i * 0.1, 0.4, 'triangle', 0.12));
  },
  lose() {
    [392, 329.63, 261.63].forEach((f, i) => tone(f, i * 0.16, 0.35, 'triangle', 0.1));
  },
};
