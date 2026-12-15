// Synthesized sound: a soft harbor bell for finds, a dull thunk for misses,
// a little arpeggio when a dawn is fully read. No audio files.

let ctx = null;
export function ensureAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type, gain) {
  if (!ctx) return;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(0, ctx.currentTime + at);
  g.gain.linearRampToValueAtTime(gain, ctx.currentTime + at + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(ctx.currentTime + at); osc.stop(ctx.currentTime + at + dur + 0.05);
}

export const sfx = {
  find(combo) { tone(660 * Math.pow(1.059, Math.min(combo, 8)), 0, 0.5, 'sine', 0.16); tone(1320, 0.02, 0.3, 'sine', 0.05); },
  miss() { tone(140, 0, 0.22, 'triangle', 0.14); },
  hint() { tone(880, 0, 0.35, 'sine', 0.08); tone(1174, 0.12, 0.4, 'sine', 0.08); },
  clear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.7, 'sine', 0.13)); },
  click() { tone(440, 0, 0.08, 'sine', 0.05); },
};
