// NEON APEX DRIFT v4 — sim/laps.js
// Lap and checkpoint logic. A lap only counts when the car crosses the
// start line having passed the 25/50/75% checkpoints in order — shortcuts
// across the infield never count. Also records lap times, best lap and the
// finish moment for the results table.

import { CHECKPOINTS } from '../config.js';

export function createLapState() {
  return {
    lap: 1,
    cp: 0, // next checkpoint index to hit
    lapStart: 0,
    lapTimes: [],
    lastLap: null,
    bestLap: null,
    finished: false,
    finishTime: null,
    cleanLap: true, // no wall touch this lap
  };
}

// s is the car's track distance (0..length), raceTime the clock. Call every
// frame after physics updates car.s. Returns an event string or null:
// 'checkpoint' | 'lap' | 'finish'.
export function updateLap(car, circuit, raceTime, totalLaps) {
  if (car.finished) return null;
  const L = circuit.length;
  const frac = car.s / L;

  // Checkpoint pass: within a window of the checkpoint fraction, in order.
  if (car.cp < CHECKPOINTS.length) {
    const target = CHECKPOINTS[car.cp];
    if (frac >= target - 0.02 && frac < target + 0.08) {
      car.cp += 1;
      return 'checkpoint';
    }
  }

  // Start-line crossing: s wrapped from near the end to near the start.
  if (car.prevS != null && car.prevS > L * 0.85 && car.s < L * 0.15) {
    if (car.cp >= CHECKPOINTS.length) {
      const lapTime = raceTime - car.lapStart;
      car.lapTimes.push(lapTime);
      car.lastLap = lapTime;
      if (!car.bestLap || lapTime < car.bestLap) car.bestLap = lapTime;
      car.lapStart = raceTime;
      car.cp = 0;
      const wasClean = car.cleanLap;
      car.cleanLap = true;
      if (car.lap >= totalLaps) {
        car.finished = true;
        car.finishTime = raceTime;
        return 'finish';
      }
      car.lap += 1;
      return wasClean ? 'lap-clean' : 'lap';
    }
    // Crossed the line without the checkpoints: no lap, keep going.
    car.cp = 0;
  }
  car.prevS = car.s;
  return null;
}

// Race progress for position sorting: finished cars rank by finish time,
// the rest by lap progress.
export function progressOf(car, circuit) {
  if (car.finished) return 1e9 - car.finishTime;
  return (car.lap - 1) * circuit.length + car.s;
}
