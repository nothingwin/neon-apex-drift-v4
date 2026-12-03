// NEON APEX DRIFT v4 — sim/draft.js
// Slipstream drafting: a car directly behind another (within a cone ahead
// of the leader, up to ~90px back) gains the draft flag. With the SLIP
// pickup active the draft also adds top speed; without it the draft still
// feeds a small boost-meter trickle, so tucking in behind a rival is always
// worth doing.

export function updateDraft(race) {
  const cars = race.cars;
  for (const car of cars) {
    car.inDraft = false;
    car.draftTarget = null;
    let bestGap = Infinity;
    for (const other of cars) {
      if (other === car || other.finished) continue;
      // Other must be ahead in race progress.
      const gap = other.progress - car.progress;
      if (gap <= 4 || gap > 110) continue;
      const dx = other.x - car.x;
      const dy = other.y - car.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 110) continue;
      // And roughly straight ahead of the car's nose.
      const fwd = Math.cos(car.angle) * dx + Math.sin(car.angle) * dy;
      if (fwd < dist * 0.72) continue;
      if (gap < bestGap) {
        bestGap = gap;
        car.draftTarget = other;
      }
    }
    if (car.draftTarget) {
      car.inDraft = true;
      car.boost = Math.min(100, car.boost + 3 * race.lastDt);
    }
  }
}
