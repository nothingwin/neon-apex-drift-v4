// NEON APEX DRIFT v4 — audio/music.js
// A tiny step sequencer: bass line, hats, kick and a sparse lead, all
// synthesized and scheduled a bar ahead with a lookahead timer. v4 gives
// every circuit its own track — tempo, root and pattern change with the
// place: the volcano pounds at 148 BPM in E minor, the harbour drags at
// 118 in D minor, the glacier glitters at 140 in B minor. The menu stays
// sparse and major so the title screen hums quietly and the race pounds.

import { ensureAudio, audioReady, audioNow, blip, noiseBurst } from './synth.js';

// A-minor driving bass, 16 steps (two bars of eighths) — Neon Bay.
const RACE_BASS = [55, 0, 55, 65.4, 55, 0, 49, 55, 55, 0, 55, 65.4, 82.4, 0, 73.4, 65.4];
const RACE_LEAD = [220, 0, 0, 261.6, 0, 0, 329.6, 0, 220, 0, 0, 261.6, 392, 0, 329.6, 0];
const MENU_BASS = [110, 0, 0, 0, 87.3, 0, 0, 0, 98, 0, 0, 0, 82.4, 0, 0, 0];

// Per-circuit tracks: bpm, bass and lead patterns (Hz, 0 = rest).
const CIRCUIT_TRACKS = {
  'neon-bay': { bpm: 132, bass: RACE_BASS, lead: RACE_LEAD },
  // Harbor Serpent: 118 BPM, D minor — slower, heavier, rain on the roof.
  'harbor-serpent': {
    bpm: 118,
    bass: [73.4, 0, 0, 73.4, 0, 87.3, 0, 73.4, 65.4, 0, 0, 65.4, 0, 58.3, 0, 73.4],
    lead: [293.7, 0, 0, 0, 349.2, 0, 0, 293.7, 0, 0, 261.6, 0, 0, 0, 349.2, 0],
  },
  // Volcano Ridge: 148 BPM, E minor — the fastest, most aggressive cut.
  'volcano-ridge': {
    bpm: 148,
    bass: [82.4, 82.4, 0, 82.4, 98, 0, 82.4, 0, 82.4, 82.4, 0, 98, 110, 0, 98, 82.4],
    lead: [329.6, 0, 392, 0, 329.6, 0, 493.9, 0, 329.6, 0, 392, 0, 440, 0, 392, 0],
  },
  // Crystal Docks: 120 BPM, C major-ish — foggy, spacious, half-time feel.
  'crystal-docks': {
    bpm: 120,
    bass: [65.4, 0, 0, 0, 98, 0, 0, 0, 82.4, 0, 0, 0, 87.3, 0, 0, 0],
    lead: [261.6, 0, 0, 329.6, 0, 0, 392, 0, 0, 0, 329.6, 0, 523.3, 0, 0, 0],
  },
  // Solar Dunes: 126 BPM, G minor — syncopated, rolling like the sand.
  'solar-dunes': {
    bpm: 126,
    bass: [49, 0, 58.3, 0, 49, 0, 0, 65.4, 49, 0, 58.3, 0, 73.4, 0, 65.4, 0],
    lead: [196, 0, 0, 233.1, 0, 293.7, 0, 0, 196, 0, 0, 233.1, 0, 0, 349.2, 0],
  },
  // Glacier Pass: 140 BPM, B minor — bright, cold, arpeggiated lead.
  'glacier-pass': {
    bpm: 140,
    bass: [61.7, 0, 61.7, 0, 73.4, 0, 61.7, 0, 61.7, 0, 61.7, 0, 87.3, 0, 82.4, 0],
    lead: [246.9, 293.7, 0, 370, 0, 293.7, 0, 246.9, 0, 293.7, 0, 370, 493.9, 0, 370, 0],
  },
  // Marina Lights: 124 BPM, F minor — wet neon, a slow swagger with a
  // pink-neon lead that hangs over the bar line.
  'marina-lights': {
    bpm: 124,
    bass: [43.7, 0, 0, 43.7, 0, 52, 0, 43.7, 0, 0, 58.3, 0, 65.4, 0, 52, 0],
    lead: [174.6, 0, 0, 207.7, 0, 0, 261.6, 0, 233.1, 0, 0, 207.7, 0, 0, 311.1, 0],
  },
  // Summit Switchback: 152 BPM, G minor — the fastest cut on the record,
  // a climbing bass that never resolves until the hairpin drops it.
  'summit-switchback': {
    bpm: 152,
    bass: [49, 49, 0, 49, 58.3, 0, 49, 0, 49, 49, 0, 58.3, 65.4, 0, 58.3, 49],
    lead: [392, 0, 466.2, 0, 392, 0, 523.3, 0, 392, 0, 466.2, 0, 587.3, 0, 523.3, 0],
  },
};

export function createMusic() {
  return {
    mode: 'menu', // 'menu' | 'race'
    trackId: 'neon-bay',
    step: 0,
    nextTime: 0,
    timer: null,
    playing: false,
  };
}

function trackFor(music) {
  if (music.mode === 'race') return CIRCUIT_TRACKS[music.trackId] || CIRCUIT_TRACKS['neon-bay'];
  return null;
}

function stepDur(music) {
  const track = trackFor(music);
  const bpm = track ? track.bpm : 100;
  return 60 / bpm / 2; // eighth notes
}

function scheduleStepAt(music, step, delay) {
  const at = Math.max(0, delay);
  const stepLen = stepDur(music);
  if (music.mode === 'menu') {
    const b = MENU_BASS[step % 16];
    if (b) blip({ type: 'sawtooth', from: b, dur: stepLen * 0.9, gain: 0.09, when: at });
    return;
  }
  const track = trackFor(music);
  const b = track.bass[step % 16];
  if (b) blip({ type: 'sawtooth', from: b, dur: stepLen * 0.9, gain: 0.14, when: at });
  if (step % 2 === 1) noiseBurst({ dur: 0.04, gain: 0.05, freq: 6000, q: 1, type: 'highpass', when: at });
  const l = track.lead[step % 16];
  if (l) blip({ type: 'square', from: l, dur: stepLen * 0.8, gain: 0.045, when: at });
  if (step % 4 === 0) blip({ type: 'sine', from: 130, to: 42, dur: 0.14, gain: 0.22, when: at });
}

export function startMusic(music, mode, trackId) {
  ensureAudio();
  if (trackId) music.trackId = trackId;
  if (!audioReady()) {
    music.mode = mode;
    return;
  }
  music.mode = mode;
  if (music.playing) return;
  music.step = 0;
  music.nextTime = audioNow() + 0.05;
  music.playing = true;
  const tick = () => {
    if (!music.playing) return;
    const now = audioNow();
    while (music.nextTime < now + 0.18) {
      scheduleStepAt(music, music.step, music.nextTime - now);
      music.nextTime += stepDur(music);
      music.step = (music.step + 1) % 16;
    }
  };
  music.timer = setInterval(tick, 40);
  tick();
}

export function setMusicMode(music, mode) {
  music.mode = mode;
}

// v4: switch the race track to a circuit's own pattern mid-session.
export function setMusicTrack(music, trackId) {
  if (CIRCUIT_TRACKS[trackId]) music.trackId = trackId;
}

export function stopMusic(music) {
  music.playing = false;
  if (music.timer) {
    clearInterval(music.timer);
    music.timer = null;
  }
}
