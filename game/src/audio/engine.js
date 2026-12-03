// NEON APEX DRIFT v4 — audio/engine.js
// The engine voice: two detuned oscillators pitched by the player car's
// speed, a filtered-noise skid voice that opens when the car slides, and a
// soft rain patter that follows the circuit's weather. One `update()` call
// per frame from boot.js drives all three.

import { ensureAudio, loopOsc, loopVoice, audioReady, audioNow } from './synth.js';
import { clamp } from '../util.js';

export function createEngineAudio() {
  return {
    oscA: null, oscB: null, skid: null, rain: null, whine: null,
    started: false,
  };
}

export function startEngineAudio(eng) {
  if (eng.started) return;
  ensureAudio();
  if (!audioReady()) return;
  eng.oscA = loopOsc({ type: 'sawtooth', freq: 55, gain: 0 });
  eng.oscB = loopOsc({ type: 'square', freq: 82, gain: 0 });
  eng.skid = loopVoice({ type: 'bandpass', freq: 900, q: 2, gain: 0 });
  eng.rain = loopVoice({ type: 'highpass', freq: 2400, q: 0.7, gain: 0 });
  // v4: boost whine — a high sine that only sings while boosting.
  eng.whine = loopOsc({ type: 'sine', freq: 880, gain: 0 });
  eng.started = true;
}

export function updateEngineAudio(eng, player, weatherId, racing, dt) {
  if (!eng.started || !audioReady()) return;
  const speed = Math.abs(player ? player.speed : 0);
  const norm = clamp(speed / 560, 0, 1);
  const boost = player && player.boosting ? 1.25 : 1;
  const t = audioNow();
  // v4: four gear steps — the pitch climbs smoothly inside a gear, then
  // jumps a semitone-ish step at each threshold, like a gearbox.
  const gear = norm < 0.25 ? 0 : norm < 0.5 ? 1 : norm < 0.75 ? 2 : 3;
  const gearStep = [0, 9, 18, 28][gear];
  const targetFreq = (52 + norm * 165 + gearStep) * boost;
  const targetGain = racing ? 0.05 + norm * 0.075 : 0.0;
  if (eng.oscA) {
    eng.oscA.osc.frequency.setTargetAtTime(targetFreq, t, 0.06);
    eng.oscA.gain.gain.setTargetAtTime(targetGain, t, 0.08);
  }
  if (eng.oscB) {
    eng.oscB.osc.frequency.setTargetAtTime(targetFreq * 1.5 + 3, t, 0.06);
    eng.oscB.gain.gain.setTargetAtTime(targetGain * 0.5, t, 0.08);
  }
  // v4: boost whine — a rising sine an octave+ above the engine, only
  // audible while the boost meter is burning.
  if (eng.whine) {
    const boosting = !!(player && player.boosting);
    eng.whine.osc.frequency.setTargetAtTime(targetFreq * 2.02, t, 0.05);
    eng.whine.gain.gain.setTargetAtTime(boosting && racing ? 0.05 : 0, t, 0.06);
  }
  const skidding = player && player.drifting && Math.abs(player.speed) > 200;
  if (eng.skid) {
    const g = skidding ? 0.11 : 0;
    eng.skid.gain.gain.setTargetAtTime(g, t, 0.05);
    eng.skid.filter.frequency.setTargetAtTime(700 + norm * 900, t, 0.1);
  }
  const wet = weatherId === 'rain' || weatherId === 'sand';
  if (eng.rain) {
    eng.rain.gain.gain.setTargetAtTime(racing && wet ? 0.028 : 0, t, 0.4);
  }
}

export function stopEngineAudio(eng) {
  if (!eng.started) return;
  for (const v of [eng.oscA, eng.oscB, eng.whine]) {
    try { v && v.osc.stop(); } catch { /* already stopped */ }
  }
  for (const v of [eng.skid, eng.rain]) {
    try { v && v.src.stop(); } catch { /* already stopped */ }
  }
  eng.started = false;
}
