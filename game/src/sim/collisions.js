// NEON APEX DRIFT v4 — sim/collisions.js
// Car-to-car contact: overlapping collision circles push apart and trade
// speed. A shielded car keeps its speed; an unshielded one loses some.
// The function also reports the impacts so the race module can play the
// sound, shake the camera and count the contact for feats.

import { CAR_RADIUS, PHYS } from '../config.js';

export function resolveCollisions(race, fx, onImpact) {
  const cars = race.cars;
  const minDist = CAR_RADIUS * 2;
  for (let i = 0; i < cars.length; i++) {
    for (let j = i + 1; j < cars.length; j++) {
      const a = cars[i];
      const b = cars[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d2 = dx * dx + dy * dy;
      if (d2 >= minDist * minDist || d2 === 0) continue;
      const d = Math.sqrt(d2);
      const nx = dx / d;
      const ny = dy / d;
      const overlap = (minDist - d) / 2;
      a.x -= nx * overlap;
      a.y -= ny * overlap;
      b.x += nx * overlap;
      b.y += ny * overlap;
      // Exchange a slice of forward speed along the impact normal.
      const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (rel < 0) {
        const push = -rel * 0.5;
        a.vx -= nx * push;
        a.vy -= ny * push;
        b.vx += nx * push;
        b.vy += ny * push;
        if (a.fx.shield <= 0 && a.fx.ghost <= 0) { a.vx *= PHYS.collideSlow; a.vy *= PHYS.collideSlow; }
        if (b.fx.shield <= 0 && b.fx.ghost <= 0) { b.vx *= PHYS.collideSlow; b.vy *= PHYS.collideSlow; }
        if (onImpact) onImpact(a, b, (a.x + b.x) / 2, (a.y + b.y) / 2, -rel);
      }
    }
  }
}
