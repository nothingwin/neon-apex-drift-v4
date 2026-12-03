// NEON APEX DRIFT v4 — sim/physics.js
// One car, one step: arcade physics in world space. Throttle and braking,
// steering that slides into a drift at speed, boost, cornering grip that
// punishes entering a hairpin flat-out, soft walls, off-track drag, and the
// timed pickup effects plus the garage upgrades the player bought. Pure
// function of (race, car, dt, ctrl) — the race module owns laps and
// positions, the renderer owns drawing.

import { PHYS, BOOST_MAX, BOOST_DRAIN, BOOST_TOP, BOOST_ACCEL, BOOST_MIN_TO_FIRE } from '../config.js';
import { upgradeBonus } from '../content/upgrades.js';
import { clamp } from '../util.js';

export function blankControl() {
  return { up: false, down: false, left: false, right: false, boost: false };
}

export function boostCap(upgrades) {
  return BOOST_MAX + upgradeBonus(upgrades, 'tank');
}

export function stepCar(race, car, dt, ctrl, isPlayer) {
  const circuit = race.circuit;
  const def = race.trackDef;
  const fx = car.fx;

  const topBase =
    car.driver.top *
    def.grip *
    (1 + upgradeBonus(car.upgrades, 'top'));
  let top = topBase;
  if (fx.turbo > 0) top *= 1.12;
  if (fx.slip > 0 && car.inDraft) top *= 1.15;
  // New pickups: ROCKET is raw straight-line speed; CHRONO is the player's
  // clock trick — rivals run 8% slower while it lasts.
  if (fx.rocket > 0) top *= 1.2;
  if (car.ai && race.player && race.player.fx && race.player.fx.chrono > 0) top *= 0.92;

  const gripBase =
    car.driver.grip * def.grip * (1 + upgradeBonus(car.upgrades, 'grip'))
    * (race.weather && race.weather.theme ? (race.weather.theme.grip ?? 1) : 1);
  let grip = gripBase * (car.offTrack ? PHYS.offTrackGrip * (1 + upgradeBonus(car.upgrades, 'suspension')) : 1);
  if (fx.grip > 0) grip *= 1.25;
  if (fx.aero > 0) grip *= 1.18;
  // New pickups: MAGNET steadies the car. Carbon brakes add grip outright —
  // later braking, earlier throttle, same line.
  if (fx.magnet > 0) grip *= 1.15;
  grip *= 1 + upgradeBonus(car.upgrades, 'brakes');

  const accel = car.driver.accel * (car.offTrack ? PHYS.offTrackDrag : 1);

  const fwdX = Math.cos(car.angle);
  const fwdY = Math.sin(car.angle);
  let fSpeed = car.vx * fwdX + car.vy * fwdY;
  let latX = car.vx - fSpeed * fwdX;
  let latY = car.vy - fSpeed * fwdY;

  // Throttle / brake / reverse.
  if (ctrl.up) fSpeed += accel * dt * (fSpeed < 0 ? 2.2 : 1);
  else if (ctrl.down) fSpeed -= accel * 1.6 * dt;
  else fSpeed -= fSpeed * 0.25 * dt;
  if (ctrl.down && fSpeed < 5) fSpeed = Math.max(fSpeed - accel * dt, -PHYS.reverseTop);
  if (!ctrl.up && !ctrl.down) fSpeed -= Math.sign(fSpeed) * PHYS.rollDrag * dt;

  // Drift: hard steering at speed. While drifting the car yaws harder and
  // the tail steps out — lateral velocity decays slowly instead of fast.
  const steer = (ctrl.left ? -1 : 0) + (ctrl.right ? 1 : 0);
  const wantDrift = steer !== 0 && ctrl.up && Math.abs(fSpeed) > 250;
  car.drifting = wantDrift;
  if (wantDrift) {
    car.driftTime += dt;
    car.driftScore += 55 * dt * (0.6 + Math.abs(fSpeed) / 500);
    car.boost = Math.min(boostCap(car.upgrades), car.boost + 16 * (1 + upgradeBonus(car.upgrades, 'drift')) * dt);
  } else {
    car.driftTime = 0;
  }

  const turnAuthority = clamp(Math.abs(fSpeed) / PHYS.turnSpeedFactor, 0, 1);
  const turn = steer * PHYS.turnRate * turnAuthority * (fSpeed < 0 ? -1 : 1)
    * (wantDrift ? PHYS.driftTurnBonus : 1);
  car.angle += turn * dt;

  // Boost: Space while the meter has charge and the car is moving.
  const cap = boostCap(car.upgrades);
  car.boosting = isPlayer && ctrl.boost && car.boost > BOOST_MIN_TO_FIRE && fSpeed > 40;
  if (car.boosting) {
    const drain = BOOST_DRAIN * (fx.surge > 0 ? 0.5 : 1);
    car.boost = Math.max(0, car.boost - drain * dt);
    fSpeed += BOOST_ACCEL * (1 + upgradeBonus(car.upgrades, 'nitro')) * dt;
    if (!car.boostHeld) {
      car.boostUses += 1;
      car.boostHeld = true;
    }
  } else {
    car.boostHeld = false;
  }
  // MAGNET refills the boost meter while it lasts — drift plus pickup.
  if (fx.magnet > 0) {
    car.boost = Math.min(cap, car.boost + 10 * dt);
  }
  const speedCap = top * (car.boosting ? BOOST_TOP : 1) * (car.offTrack ? PHYS.offTrackTop : 1);
  if (fSpeed > speedCap) fSpeed = Math.max(speedCap, fSpeed - accel * 2.4 * dt);
  if (fSpeed < -PHYS.reverseTop) fSpeed = -PHYS.reverseTop;

  // Drag.
  fSpeed -= fSpeed * PHYS.drag * dt * (car.offTrack ? 1.6 : 1);

  // Recompose velocity: forward speed along the new heading, lateral
  // velocity decayed by grip (slow while drifting — that is the slide).
  const latDecay = wantDrift ? PHYS.driftGrip : PHYS.normalGrip;
  const keep = Math.max(0, 1 - latDecay * grip * dt * 60 * 0.16);
  latX *= keep;
  latY *= keep;
  const nFwdX = Math.cos(car.angle);
  const nFwdY = Math.sin(car.angle);
  car.vx = nFwdX * fSpeed + latX;
  car.vy = nFwdY * fSpeed + latY;
  car.speed = fSpeed;
  car.maxSpeed = Math.max(car.maxSpeed, Math.abs(fSpeed));

  car.x += car.vx * dt;
  car.y += car.vy * dt;

  // Track position + walls. The wall is soft: push the car back inside,
  // bleed speed, throw sparks — never a hard stop.
  const near = circuit.nearest(car.x, car.y);
  car.s = near.s;
  car.d = near.d;
  car.offTrack = Math.abs(near.d) > circuit.halfWidth;
  const limit = circuit.halfWidth + 6;
  if (Math.abs(near.d) > limit) {
    const over = Math.abs(near.d) - limit;
    const p = circuit.samples[circuit.indexAt(near.s)];
    const sign = near.d > 0 ? 1 : -1;
    car.x -= p.nx * sign * over;
    car.y -= p.ny * sign * over;
    const intoWall = (car.vx * p.nx + car.vy * p.ny) * sign;
    if (intoWall > 0) {
      car.vx -= p.nx * sign * intoWall * (1 + PHYS.wallBounce);
      car.vy -= p.ny * sign * intoWall * (1 + PHYS.wallBounce);
    }
    // GHOST phases through the wall like SHIELD does — no scrape slowdown.
    if (fx.shield <= 0 && fx.ghost <= 0) {
      car.speed *= PHYS.wallScrapeSlow;
      car.vx *= PHYS.wallScrapeSlow;
      car.vy *= PHYS.wallScrapeSlow;
    }
    car.wallTouch = true;
    car.wallTouches += 1;
    const fresh = circuit.nearest(car.x, car.y);
    car.s = fresh.s;
    car.d = fresh.d;
  } else {
    car.wallTouch = false;
  }

  // Timed effects tick down.
  for (const k of Object.keys(fx)) {
    if (fx[k] > 0) fx[k] = Math.max(0, fx[k] - dt);
  }
  return car;
}

// Respawn a car that is stuck or facing the wrong way: back onto the
// racing line at its current s, pointed along the track.
export function respawnCar(race, car) {
  const pose = race.circuit.poseAt(car.s, 0);
  car.x = pose.x;
  car.y = pose.y;
  car.angle = pose.angle;
  car.vx = Math.cos(pose.angle) * 60;
  car.vy = Math.sin(pose.angle) * 60;
  car.speed = 60;
}
