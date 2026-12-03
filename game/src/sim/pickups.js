// NEON APEX DRIFT v4 — sim/pickups.js
// Pickup placement and collection. Ten pickups sit on the racing line at
// fixed lap fractions; when a car drives through one it is consumed, its
// effect applies, and it respawns after a delay with a new type. Rivals
// collect them too — the AI steers toward a pickup when one is close.

import { PICKUPS, PICKUP_SPOTS, pickupById } from '../content/pickups.js';
import { makeRng } from '../rng.js';
import { SCORE } from '../config.js';
import { boostCap } from './physics.js';

export function createPickups(circuit, seed) {
  const rng = makeRng((seed ?? 7) * 31 + 5);
  return PICKUP_SPOTS.map((frac, i) => {
    const s = frac * circuit.length;
    const pose = circuit.poseAt(s, (i % 2 === 0 ? -1 : 1) * 8);
    return {
      type: PICKUPS[Math.floor(rng() * PICKUPS.length)].id,
      x: pose.x, y: pose.y, s,
      taken: false, respawn: 0,
    };
  });
}

// Apply a pickup's effect to a car. Returns the pickup def for the caller
// to announce (callout / sound / score).
export function applyPickup(car, type) {
  const def = pickupById(type);
  const fx = car.fx;
  switch (type) {
    case 'nitro': car.boost = Math.min(boostCap(car.upgrades), car.boost + 40); break;
    case 'turbo': fx.turbo = def.dur; break;
    case 'grip': fx.grip = def.dur; break;
    case 'aero': fx.aero = def.dur; break;
    case 'shield': fx.shield = def.dur; break;
    case 'cell': car.boost = boostCap(car.upgrades); break;
    case 'slip': fx.slip = def.dur; break;
    case 'pit':
      car.wallTouches = Math.max(0, car.wallTouches - 2);
      car.cleanLap = true;
      break;
    case 'overdrive': fx.overdrive = def.dur; break;
    case 'surge': fx.surge = def.dur; break;
    default: break;
  }
  return def;
}

export function updatePickups(race, dt, onCollect) {
  for (const p of race.pickups) {
    if (p.taken) {
      p.respawn -= dt;
      if (p.respawn <= 0) {
        p.taken = false;
        p.type = PICKUPS[Math.floor(Math.random() * PICKUPS.length)].id;
        const pose = race.circuit.poseAt(p.s, (Math.random() < 0.5 ? -1 : 1) * 8);
        p.x = pose.x;
        p.y = pose.y;
      }
      continue;
    }
    for (const car of race.cars) {
      if (car.finished) continue;
      const dx = car.x - p.x;
      const dy = car.y - p.y;
      if (dx * dx + dy * dy < 28 * 28) {
        p.taken = true;
        p.respawn = 9 + Math.random() * 5;
        const def = applyPickup(car, p.type);
        car.score += SCORE.pickup;
        if (onCollect) onCollect(car, def, p);
        break;
      }
    }
  }
}
