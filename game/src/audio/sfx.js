// NEON APEX DRIFT v4 — audio/sfx.js
// One-shot sound effects, all synthesized: countdown beeps, the GO fanfare,
// overtake chirp, pickup chime, wall thud, collision crunch, lap bell, win
// arpeggio, feat toast sparkle and UI clicks. Each is a tiny recipe over
// the synth core — no samples, no files.

import { blip, noiseBurst } from './synth.js';

export function sfxCount(n) {
  if (n === 3) blip({ type: 'square', from: 660, dur: 0.14, gain: 0.22 });
  else if (n === 2) blip({ type: 'square', from: 660, dur: 0.14, gain: 0.22 });
  else blip({ type: 'square', from: 440, dur: 0.14, gain: 0.22 });
}

export function sfxGo() {
  blip({ type: 'square', from: 880, dur: 0.3, gain: 0.26 });
  blip({ type: 'square', from: 1320, dur: 0.34, gain: 0.16, when: 0.02 });
}

export function sfxOvertake() {
  blip({ type: 'sine', from: 520, to: 1040, dur: 0.16, gain: 0.2 });
}

// v4: overtake whoosh — a band of filtered noise sweeping up past the car.
export function sfxWhoosh() {
  noiseBurst({ dur: 0.18, gain: 0.16, freq: 900, q: 1.2, type: 'bandpass' });
  noiseBurst({ dur: 0.22, gain: 0.14, freq: 3200, q: 1.2, type: 'bandpass', when: 0.1 });
}

// v4: photo-finish sting — a fast rising arp with a noise crash on top.
export function sfxPhotoFinish() {
  const notes = [523, 659, 784, 1046, 1318, 1568];
  notes.forEach((f, i) => blip({ type: 'triangle', from: f, dur: 0.16, gain: 0.2, when: i * 0.06 }));
  noiseBurst({ dur: 0.3, gain: 0.12, freq: 5000, q: 0.8, type: 'highpass', when: 0.3 });
}

// v4: feat fanfare — a longer major climb for results-screen unlocks.
export function sfxFeatFanfare() {
  const notes = [523, 659, 784, 1046, 784, 1046, 1318];
  notes.forEach((f, i) => blip({ type: 'triangle', from: f, dur: 0.28, gain: 0.2, when: i * 0.09 }));
}

// v4: weather-shift rumble — low sine drop under a swell of wind noise.
export function sfxWeatherShift() {
  blip({ type: 'sine', from: 90, to: 38, dur: 0.9, gain: 0.3 });
  noiseBurst({ dur: 0.8, gain: 0.1, freq: 500, q: 0.7, type: 'lowpass' });
  noiseBurst({ dur: 0.6, gain: 0.08, freq: 2400, q: 0.7, type: 'highpass', when: 0.35 });
}

export function sfxPickup() {
  blip({ type: 'sine', from: 740, to: 1180, dur: 0.12, gain: 0.18 });
  blip({ type: 'sine', from: 1180, to: 1560, dur: 0.12, gain: 0.12, when: 0.07 });
}

export function sfxLap() {
  blip({ type: 'triangle', from: 880, dur: 0.18, gain: 0.22 });
  blip({ type: 'triangle', from: 1174, dur: 0.22, gain: 0.18, when: 0.12 });
}

export function sfxCollision(force) {
  const g = Math.min(0.4, 0.1 + force * 0.001);
  noiseBurst({ dur: 0.18, gain: g, freq: 320, q: 0.8, type: 'lowpass' });
  blip({ type: 'sine', from: 140, to: 60, dur: 0.16, gain: g * 0.8 });
}

export function sfxWall() {
  noiseBurst({ dur: 0.1, gain: 0.16, freq: 900, q: 1.5 });
}

export function sfxBoost() {
  noiseBurst({ dur: 0.35, gain: 0.14, freq: 1800, q: 1 });
  blip({ type: 'sawtooth', from: 220, to: 660, dur: 0.3, gain: 0.08 });
}

export function sfxWin() {
  const notes = [523, 659, 784, 1046, 1318];
  notes.forEach((f, i) => blip({ type: 'triangle', from: f, dur: 0.3, gain: 0.2, when: i * 0.11 }));
}

export function sfxFeat() {
  blip({ type: 'sine', from: 1046, to: 1568, dur: 0.22, gain: 0.16 });
  blip({ type: 'sine', from: 1568, to: 2093, dur: 0.26, gain: 0.12, when: 0.1 });
}

export function sfxClick() {
  blip({ type: 'square', from: 1200, dur: 0.05, gain: 0.12 });
}

export function sfxBack() {
  blip({ type: 'square', from: 700, to: 420, dur: 0.08, gain: 0.12 });
}

export function sfxBuy() {
  blip({ type: 'sine', from: 880, dur: 0.1, gain: 0.18 });
  blip({ type: 'sine', from: 1318, dur: 0.16, gain: 0.16, when: 0.08 });
}

export function sfxDenied() {
  blip({ type: 'square', from: 220, to: 160, dur: 0.14, gain: 0.16 });
}

// Time-trial beep sequence: three low ticks and a high GO, spaced exactly
// like the race countdown but pitched for a solo run against the clock.
export function sfxTtBeep(n) {
  if (n > 0) {
    blip({ type: 'square', from: 520, dur: 0.12, gain: 0.2 });
    blip({ type: 'sine', from: 1040, dur: 0.08, gain: 0.1, when: 0.02 });
  } else {
    blip({ type: 'square', from: 1040, dur: 0.28, gain: 0.24 });
    blip({ type: 'square', from: 1568, dur: 0.3, gain: 0.14, when: 0.02 });
  }
}

// Time-trial sector chime: a short two-note ping when a lap beats the ghost
// split — the only sound in a solo run that says "you are ahead".
export function sfxTtSector(ahead) {
  if (ahead) {
    blip({ type: 'sine', from: 1174, to: 1568, dur: 0.14, gain: 0.18 });
    blip({ type: 'sine', from: 1568, to: 2093, dur: 0.16, gain: 0.12, when: 0.09 });
  } else {
    blip({ type: 'sine', from: 784, to: 587, dur: 0.16, gain: 0.14 });
  }
}

// New-pickup sting: a bright four-note rise for ROCKET, MAGNET, CHRONO and
// GHOST — distinct from the plain pickup chime so the player hears that
// something new just landed in their hands.
export function sfxNewPickup() {
  const notes = [659, 880, 1108, 1318];
  notes.forEach((f, i) => blip({ type: 'triangle', from: f, dur: 0.14, gain: 0.18, when: i * 0.05 }));
  noiseBurst({ dur: 0.16, gain: 0.08, freq: 7000, q: 1, type: 'highpass', when: 0.18 });
}

// Ghost-phase shimmer: a soft detuned wash that plays while GHOST is active,
// so the phase has a sound as well as a look.
export function sfxGhostPhase() {
  blip({ type: 'sine', from: 880, to: 1760, dur: 0.5, gain: 0.1 });
  blip({ type: 'sine', from: 932, to: 1864, dur: 0.5, gain: 0.08, when: 0.04 });
}
