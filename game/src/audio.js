// Procedural match audio: whistle, boot on ball, crowd swell. No samples.
let ctx = null, muted = false;
function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  if (muted || !ensure()) return;
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
}
function noise(dur, gain = 0.1, freq = 900) {
  if (muted || !ensure()) return;
  const n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(ctx.destination); src.start();
}
export const sfx = {
  unlock: () => ensure(),
  toggleMute: () => (muted = !muted),
  get muted() { return muted; },
  kick: (power = 0.5) => { tone(120 + power * 80, 0.12, 'sine', 0.16, -70); noise(0.06, 0.05, 500); },
  whistle: (long = false) => { tone(2350, long ? 0.7 : 0.28, 'square', 0.045); tone(2480, long ? 0.7 : 0.28, 'square', 0.03); },
  tackle: () => noise(0.14, 0.12, 300),
  post: () => tone(1180, 0.35, 'triangle', 0.1, -500),
  cheer: () => { noise(1.4, 0.16, 1100); [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.08), i * 130)); },
  groan: () => { noise(0.8, 0.08, 500); tone(220, 0.6, 'sawtooth', 0.04, -90); },
};
