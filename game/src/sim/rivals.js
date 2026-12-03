// NEON APEX DRIFT v4 — sim/rivals.js
// AI drivers. Each rival steers toward a lookahead point on its own
// racing line, brakes for corners by reading the bend ahead, and rubber-
// bands gently to keep the field close. Personalities change the recipe:
// BLOCKERs cover the inside when the player closes in, DIVERs brake late
// and slide wide, ROOKIEs wobble and occasionally miss a braking point,
// AGGRESSIVEs run hotter top speeds and squeeze gaps, STEADYs never make
// mistakes but never take risks either.

import { AI_LOOKAHEAD, RUBBER_BAND_MAX } from '../config.js';
import { clamp, wrapAngle } from '../util.js';
import { makeRng, range } from '../rng.js';

const STYLE = {
  blocker: { line: 0.5, brake: 1.0, mistake: 0.004, top: 0.0, wobble: 0.15 },
  diver: { line: 0.9, brake: 0.72, mistake: 0.02, top: 0.015, wobble: 0.3 },
  rookie: { line: 0.7, brake: 1.12, mistake: 0.05, top: -0.01, wobble: 0.6 },
  steady: { line: 0.6, brake: 1.05, mistake: 0.0, top: 0.0, wobble: 0.05 },
  aggressive: { line: 0.8, brake: 0.85, mistake: 0.012, top: 0.02, wobble: 0.25 },
};

export function createRival(car, race, rngSeed) {
  const rng = makeRng(rngSeed);
  const st = STYLE[car.driver.style] || STYLE.steady;
  const rival = {
    car,
    rng,
    style: st,
    // Racing-line offset (-1..1 of half width), wanders slowly.
    lineOffset: range(rng, -0.5, 0.5),
    lineTimer: 0,
    mistakeTimer: 0,
    mistakeSteer: 0,
    ctrl: { up: true, down: false, left: false, right: false, boost: false },
    boostTimer: range(rng, 4, 12),
  };

  rival.update = function update(dt) {
    const c = rival.car;
    const circuit = race.circuit;
    const ctrl = rival.ctrl;
    ctrl.up = true;
    ctrl.down = false;
    ctrl.left = false;
    ctrl.right = false;
    ctrl.boost = false;

    // Wandering racing line.
    rival.lineTimer -= dt;
    if (rival.lineTimer <= 0) {
      rival.lineTimer = 2 + rng() * 3;
      rival.lineOffset = range(rng, -st.line, st.line);
    }

    // BLOCKER: when the player is close behind, move onto their line.
    let dTarget = rival.lineOffset * circuit.halfWidth * 0.55;
    if (car.driver.style === 'blocker' && race.player) {
      const p = race.player;
      const gap = p.progress - c.progress;
      if (gap > -160 && gap < 0) {
        dTarget = p.d * 0.9; // cover the player's line
      }
    }

    // Mistakes: a wobble window where steering is biased wrong.
    rival.mistakeTimer -= dt;
    if (rival.mistakeTimer <= 0 && rng() < st.mistake * (race.difficulty?.aiMistake ?? 1) * dt * 60) {
      rival.mistakeTimer = 0.5 + rng() * 0.9;
      rival.mistakeSteer = (rng() < 0.5 ? -1 : 1) * (0.5 + rng() * 0.5);
    }
    if (rival.mistakeTimer > 0) dTarget += rival.mistakeSteer * 26;

    // Pickups: drift the line toward a nearby one.
    for (const pk of race.pickups) {
      if (pk.taken) continue;
      const along = pk.s - c.s;
      if (along > 0 && along < 320) {
        const pose = circuit.poseAt(pk.s, 0);
        const dx = pose.x - c.x;
        const dy = pose.y - c.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 200) {
          dTarget = clamp((pk.x - c.x) * 0.4, -30, 30) + (pk.y - c.y) * 0;
          break;
        }
      }
    }

    // Aim at the lookahead point.
    const ahead = clamp(Math.abs(c.speed) * 0.55, 120, AI_LOOKAHEAD);
    const target = circuit.poseAt(c.s + ahead, dTarget);
    const wantAngle = Math.atan2(target.y - c.y, target.x - c.x);
    let diff = wrapAngle(wantAngle - c.angle);

    // Corner speed: read the bend ahead and lift/brake for it.
    const bend = Math.abs(circuit.bendAt(c.s + 130, 260));
    const cornerTop = 560 - bend * 2600 * st.brake;
    const rubber = race.player
      ? clamp((race.player.progress - c.progress) / 4000, -1, 1) * RUBBER_BAND_MAX
      : 0;
    // v4: difficulty scales the AI's top speed and mistake rate.
    const diffCfg = race.difficulty || { aiTop: 1, aiMistake: 1 };
    const myTop = c.driver.top * (1 + st.top + rubber) * race.trackDef.grip * diffCfg.aiTop;
    const targetSpeed = Math.min(myTop, cornerTop);
    if (c.speed > targetSpeed + 12) {
      ctrl.up = false;
      ctrl.down = true; // brake
    }

    // Steering: proportional to the angle error, with wobble.
    const wob = Math.sin(race.raceTime * 2.1 + c.gridPos * 1.7) * st.wobble * 0.06;
    diff += wob + (rival.mistakeTimer > 0 ? rival.mistakeSteer * 0.22 : 0);
    if (diff > 0.06) ctrl.right = true;
    else if (diff < -0.06) ctrl.left = true;

    // Boost on straights when the meter is full and a rival is near.
    rival.boostTimer -= dt;
    if (rival.boostTimer <= 0) {
      rival.boostTimer = 6 + rng() * 8;
      if (bend < 0.0004 && c.boost > 60) ctrl.boost = true;
    }
    return ctrl;
  };

  return rival;
}

// Autopilot for the player car in staged screenshot scenes: same brain,
// steadier hands, no mistakes.
export function createAutopilot(car, race, rngSeed) {
  const r = createRival(car, race, rngSeed);
  r.style = STYLE.steady;
  r.mistakeTimer = -999;
  return r;
}
