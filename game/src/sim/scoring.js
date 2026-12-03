// NEON APEX DRIFT v4 — sim/scoring.js
// Score, combo and drift banking. Every scoring event flows through
// `award()`: the base points are multiplied by the car's live combo
// (x1..x8) and doubled again while OVERDRIVE is active, then the combo
// timer refreshes. Drifting banks points continuously while the slide
// holds; the combo decays when nothing scores for a while.

import { COMBO_MAX, COMBO_WINDOW, DRIFT_SCORE_RATE, SCORE } from '../config.js';
import { clamp } from '../util.js';

export function award(car, base, label) {
  const mult = car.fx.overdrive > 0 ? car.combo * 2 : car.combo;
  const pts = Math.round(base * mult * (car.scoreMult || 1));
  car.score += pts;
  car.comboTimer = COMBO_WINDOW;
  if (label) car.lastScoreLabel = label;
  return pts;
}

export function tickCombo(car, dt) {
  if (car.comboTimer > 0) {
    car.comboTimer -= dt;
    if (car.comboTimer <= 0) car.combo = 1;
  }
}

export function raiseCombo(car) {
  car.combo = clamp(car.combo + 1, 1, COMBO_MAX);
  car.comboTimer = COMBO_WINDOW;
}

export function driftTick(car, dt) {
  if (!car.drifting) return 0;
  const pts = Math.round(DRIFT_SCORE_RATE * dt * car.combo * (car.fx.overdrive > 0 ? 2 : 1) * (car.scoreMult || 1));
  car.score += pts;
  car.driftScore += pts;
  car.comboTimer = COMBO_WINDOW;
  return pts;
}

// End-of-race bonus breakdown, for the results screen.
export function raceBonuses(car, position, laps) {
  const out = [];
  if (position === 1) out.push({ label: 'WIN BONUS', pts: SCORE.win });
  else if (position <= 3) out.push({ label: 'PODIUM BONUS', pts: SCORE.podium });
  if (car.bestLap) out.push({ label: 'BEST LAP', pts: Math.round(300 * (car.bestLap < 95 ? 1 : 0.5)) });
  out.push({ label: 'DRIFT BANK', pts: Math.round(car.driftScore * 0.2) });
  return out;
}
