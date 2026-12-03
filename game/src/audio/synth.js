// NEON APEX DRIFT v4 — audio/synth.js
// The synth core: one lazily created AudioContext, a master gain, a mute
// flag, and the tiny helpers every other audio module uses — oscillator
// voices, filtered noise, and short envelopes. No audio files anywhere:
// every sound in the game is synthesized here.

let ctx = null;
let master = null;
let muted = false;
let noiseBuffer = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.55;
    master.connect(ctx.destination);
    // 1s of white noise, reused by skid, rain and crash sounds.
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  } catch {
    ctx = null;
  }
  return ctx;
}

export function audioReady() {
  return !!ctx;
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.value = m ? 0 : 0.55;
}

export function isMuted() {
  return muted;
}

export function audioNow() {
  return ctx ? ctx.currentTime : 0;
}

export function masterGain() {
  return master;
}

export function getNoiseBuffer() {
  return noiseBuffer;
}

// A one-shot tone: type, frequency slide, gain envelope, duration.
export function blip({ type = 'square', from = 440, to = null, dur = 0.12, gain = 0.2, when = 0, slideType = 'exponential' }) {
  if (!ctx || !master) return null;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(20, from), t0);
  if (to != null) {
    if (slideType === 'exponential') osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
    else osc.frequency.linearRampToValueAtTime(Math.max(20, to), t0 + dur);
  }
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
  return osc;
}

// A burst of filtered noise: type, filter frequency, Q, duration, gain.
export function noiseBurst({ dur = 0.2, gain = 0.25, freq = 1200, q = 1, type = 'bandpass', when = 0 }) {
  if (!ctx || !master || !noiseBuffer) return null;
  const t0 = ctx.currentTime + when;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(g);
  g.connect(master);
  src.start(t0);
  src.stop(t0 + dur + 0.02);
  return src;
}

// A looping noise voice with its own gain + filter, for engine/skid/rain.
// Caller keeps the returned handles and drives gain/frequency per frame.
export function loopVoice({ type = 'bandpass', freq = 800, q = 1, gain = 0 }) {
  if (!ctx || !master || !noiseBuffer) return null;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter);
  filter.connect(g);
  g.connect(master);
  src.start();
  return { src, filter, gain: g };
}

export function loopOsc({ type = 'sawtooth', freq = 80, gain = 0 }) {
  if (!ctx || !master) return null;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.value = gain;
  osc.connect(g);
  g.connect(master);
  osc.start();
  return { osc, gain: g };
}
