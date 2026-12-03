// NEON APEX DRIFT v4 — sim/race.js
// The race orchestrator: builds the grid, runs the countdown, steps every
// car through physics, resolves collisions and drafts, hands out pickups,
// counts laps, tracks positions and overtakes, fires callouts and feeds the
// effects bus. Audio and screens stay outside — the race reports through
// `race.events`, which boot.js drains once per frame.

import {
  LAPS_DEFAULT, COUNTDOWN_SECONDS, FINISH_FREEZE_SECONDS, SCORE,
  POINTS_TABLE, GRID_SIZE,
} from '../config.js';
import { buildCircuit } from './circuit.js';
import { stepCar, blankControl, respawnCar } from './physics.js';
import { updateLap, progressOf } from './laps.js';
import { resolveCollisions } from './collisions.js';
import { updateDraft } from './draft.js';
import { placeGrid } from './grid.js';
import { createPickups, updatePickups } from './pickups.js';
import { createRival } from './rivals.js';
import { createWeatherState } from './weather.js';
import { difficultyById } from '../content/difficulty.js';
import { award, tickCombo, driftTick, raiseCombo, raceBonuses } from './scoring.js';
import { liveCheck } from './feats.js';
import { spawnParticles, addSkid } from '../fx.js';
import { makeRng } from '../rng.js';
import { clamp } from '../util.js';

function makeCar(driver, upgrades) {
  return {
    driver,
    ai: driver.ai,
    x: 0, y: 0, angle: 0, vx: 0, vy: 0, speed: 0,
    drifting: false, driftTime: 0, driftScore: 0,
    boost: 60, boosting: false, boostUses: 0, boostHeld: false,
    offTrack: false, s: 0, d: 0, prevS: null,
    lap: 1, cp: 0, lapStart: 0, lapTimes: [],
    lastLap: null, bestLap: null,
    finished: false, finishTime: null, cleanLap: true,
    fx: { turbo: 0, grip: 0, aero: 0, shield: 0, slip: 0, overdrive: 0, surge: 0, rocket: 0, magnet: 0, chrono: 0, ghost: 0 },
    pickupUses: 0, pickupLog: [], ghostStartPos: null,
    inDraft: false, draftTarget: null,
    score: 0, combo: 1, comboTimer: 0,
    overtakes: 0, overtakeTimer: 0, wallTouches: 0, maxSpeed: 0,
    position: GRID_SIZE, progress: 0, gridPos: GRID_SIZE, prevPosition: GRID_SIZE,
    upgrades: driver.ai ? {} : (upgrades || {}),
    wallTouch: false, stuckT: 0,
    progWindow: null, // {t, progress} — no-progress stall detection
  };
}

export function createRace(trackDef, drivers, seed, upgrades, opts = {}) {
  const circuit = buildCircuit(trackDef, seed ?? 7);
  const difficulty = difficultyById(opts.difficulty);
  const race = {
    trackDef,
    circuit,
    cars: drivers.map((d) => makeCar(d, upgrades)),
    laps: opts.laps || LAPS_DEFAULT,
    seed: seed ?? 7,
    state: 'countdown',
    countT: COUNTDOWN_SECONDS,
    countShown: -1,
    raceTime: 0,
    lastDt: 1 / 60,
    events: [],
    featsLive: {},
    weather: createWeatherState(trackDef.weather),
    over: false,
    finishT: 0,
    champ: opts.champ || null,
    playerResult: null,
    // v4: difficulty resolves once here; rivals and scoring read it.
    difficulty,
    // v4: the season rival — the driver the player is measured against.
    rivalId: opts.rivalId || 'dante',
    // v4: mid-race weather shift, when the circuit defines one.
    shift: trackDef.shift ? { ...trackDef.shift, done: false } : null,
    shifted: false,
    // Time-trial mode: a solo 3-lap run against the clock. No rivals, no
    // points — the ghost is the player's own best lap, set in storage.
    ttMode: !!opts.ttMode,
    ttGhost: opts.ttGhost || null,
  };
  race.player = race.cars.find((c) => !c.ai) || race.cars[0];
  for (const car of race.cars) car.scoreMult = difficulty.score;
  race.pickups = createPickups(circuit, seed ?? 7);
  race.rivals = race.cars.map((car, i) => (car.ai ? createRival(car, race, (seed ?? 7) * 13 + i * 7 + 3) : null));
  placeGrid(race);
  sortPositions(race);
  return race;
}

export function startCountdown(race) {
  race.state = 'countdown';
  race.countT = COUNTDOWN_SECONDS;
  race.countShown = -1;
}

export function sortPositions(race) {
  for (const car of race.cars) car.progress = progressOf(car, race.circuit);
  const order = [...race.cars].sort((a, b) => b.progress - a.progress);
  order.forEach((car, i) => {
    car.prevPosition = car.position;
    car.position = i + 1;
  });
  return order;
}

function buildResult(race, winMargin) {
  const p = race.player;
  const bonuses = raceBonuses(p, p.position, race.laps);
  const bonusPts = bonuses.reduce((s, b) => s + b.pts, 0);
  const totalScore = p.score + bonusPts;
  // v4: the season rival — did the player finish ahead of them?
  const rivalCar = race.cars.find((c) => c.driver.id === race.rivalId);
  return {
    circuitId: race.trackDef.id,
    circuitName: race.trackDef.name,
    position: p.position,
    gridPos: p.gridPos,
    laps: race.laps,
    raceTime: p.finishTime ?? race.raceTime,
    bestLap: p.bestLap,
    lastLap: p.lastLap,
    lapTimes: [...p.lapTimes],
    score: totalScore,
    driftScore: Math.round(p.driftScore),
    driftEarned: Math.round(p.driftScore * 0.2) + (p.position === 1 ? 150 : 0),
    overtakes: p.overtakes,
    boostUses: p.boostUses,
    wallTouches: p.wallTouches,
    maxSpeed: Math.round(p.maxSpeed),
    par: race.trackDef.par,
    winMargin,
    bonuses,
    points: POINTS_TABLE[clamp(p.position - 1, 0, 7)],
    difficulty: race.difficulty.id,
    champ: !!race.champ,
    shifted: race.shifted,
    // Time-trial fields: the timetrial module and its feats read these.
    ttMode: !!race.ttMode,
    ttGhost: race.ttGhost,
    pickupUses: p.pickupUses || 0,
    pickupLog: [...(p.pickupLog || [])],
    newPickupUses: (p.pickupLog || []).filter((t) => t === 'rocket' || t === 'magnet' || t === 'chrono' || t === 'ghost').length,
    ttLapsUnderPar: race.trackDef.par != null
      ? p.lapTimes.filter((t) => t < race.trackDef.par).length
      : 0,
    rivalShort: rivalCar ? rivalCar.driver.short : null,
    rivalPosition: rivalCar ? rivalCar.position : null,
    beatRival: rivalCar ? p.position < rivalCar.position : false,
    standings: race.cars
      .map((c) => ({
        name: c.driver.name, short: c.driver.short, color: c.driver.color,
        position: c.position, bestLap: c.bestLap,
        time: c.finishTime,
        gap: c.finished && c.finishTime != null && p.finishTime != null
          ? c.finishTime - p.finishTime : null,
        isPlayer: !c.ai,
      }))
      .sort((a, b) => a.position - b.position),
  };
}

export function updateRace(race, dt, playerCtrl, fx, hooks = {}) {
  race.lastDt = dt;
  if (race.over) return;

  // --- countdown ------------------------------------------------------------
  if (race.state === 'countdown') {
    race.countT -= dt;
    const now = Math.ceil(race.countT);
    if (now !== race.countShown && now > 0) {
      race.countShown = now;
      race.events.push({ type: 'count', n: now });
    }
    if (race.countT <= 0) {
      race.state = 'racing';
      race.raceTime = 0;
      for (const car of race.cars) car.lapStart = 0;
      race.events.push({ type: 'go' });
    }
    return;
  }

  if (race.state !== 'racing' && race.state !== 'finished') return;
  if (race.state === 'racing' || race.state === 'finished') race.raceTime += dt;

  // --- step every car -------------------------------------------------------
  if (race.state === 'racing' || race.state === 'finished') {
    const ctrls = race.cars.map((car, i) => {
      if (!car.ai) return playerCtrl;
      if (car.finished) return blankControl();
      return race.rivals[i].update(dt);
    });
    for (let i = 0; i < race.cars.length; i++) {
      const car = race.cars[i];
      if (car.finished) continue;
      stepCar(race, car, dt, ctrls[i], !car.ai);
      if (Math.abs(car.speed) < 12 && car.offTrack) {
        car.stuckT += dt;
        if (car.stuckT > 2) {
          respawnCar(race, car);
          car.stuckT = 0;
        }
      } else {
        car.stuckT = 0;
      }
    }

    resolveCollisions(race, fx, (a, b, x, y, force) => {
      race.events.push({ type: 'collision', a, b, x, y, force });
    });
    updateDraft(race);
    updatePickups(race, dt, (car, def) => {
      race.events.push({ type: 'pickup', car, def });
    });

    // --- laps, positions, overtakes -----------------------------------------
    for (const car of race.cars) {
      if (car.finished) continue;
      const ev = updateLap(car, race.circuit, race.raceTime, race.laps);
      if (ev === 'finish') {
        race.events.push({ type: 'finish', car });
      } else if (ev === 'lap' || ev === 'lap-clean') {
        if (ev === 'lap-clean') car.score += SCORE.cleanLap;
        car.score += SCORE.lapComplete;
        race.events.push({ type: 'lap', car, clean: ev === 'lap-clean' });
        // v4: mid-race weather shift — when the player starts the shift
        // lap, the sky changes: new theme, new grip, callout + sting.
        if (car === race.player && race.shift && !race.shift.done && car.lap >= race.shift.lap) {
          race.shift.done = true;
          race.shifted = true;
          race.weather = createWeatherState(race.shift.to);
          race.events.push({ type: 'weather-shift', to: race.shift.to, label: race.shift.label });
        }
      }
      if (car.wallTouch) car.cleanLap = false;
      if (car.overtakeTimer > 0) car.overtakeTimer -= dt;
      tickCombo(car, dt);
      driftTick(car, dt);
    }

    const order = sortPositions(race);
    const p = race.player;
    // Overtakes only count once the gain holds: at the start the field is
    // bunched and positions flicker frame to frame, which would otherwise
    // farm points and the overtake feat for free.
    if (!p.finished && p.position < p.prevPosition && p.overtakeTimer <= 0) {
      const gained = p.prevPosition - p.position;
      p.overtakes += gained;
      p.overtakeTimer = 1.5;
      raiseCombo(p);
      const pts = award(p, SCORE.overtake * gained, 'OVERTAKE');
      race.events.push({
        type: 'overtake', car: p, gained, pts,
        text: gained > 1 ? 'DOUBLE OVERTAKE!' : 'OVERTAKE!',
      });
    }

    // --- effects: drift smoke, boost flames, skid marks, wall sparks -------
    if (fx) {
      for (const car of race.cars) {
        if (car.finished) continue;
        const bx = car.x - Math.cos(car.angle) * 16;
        const by = car.y - Math.sin(car.angle) * 16;
        if (car.drifting && Math.abs(car.speed) > 200) {
          spawnParticles(fx, 'smoke', bx, by, {
            count: 2, speed: 40, life: 0.9, size: 7, color: '#c8d4e8', grow: 14, drag: 1.4,
            vx: -car.vx * 0.12, vy: -car.vy * 0.12,
          });
          if (Math.random() < 0.7) addSkid(fx, bx, by, car.angle);
        }
        if (car.boosting) {
          spawnParticles(fx, 'flame', bx, by, {
            count: 3, speed: 60, life: 0.35, size: 5,
            color: Math.random() < 0.5 ? '#ff7a2a' : '#ffd319',
            vx: -car.vx * 0.25, vy: -car.vy * 0.25,
          });
        }
        if (car.wallTouch && Math.abs(car.speed) > 120 && Math.random() < 0.6) {
          spawnParticles(fx, 'spark', car.x, car.y, {
            count: 3, speed: 200, life: 0.4, size: 2, color: '#ffd319',
          });
        }
      }
    }

    // --- live feats -----------------------------------------------------------
    if (hooks.vault) liveCheck(race, hooks.vault, hooks.onUnlock);

    // --- stall detection: no race progress for 10s → back on the line ----
    // (a driver wedged against a wall with no steering otherwise never
    // finishes a lap; R does the same thing by hand).
    for (const car of race.cars) {
      if (car.finished) continue;
      if (!car.progWindow) car.progWindow = { t: 0, progress: car.progress };
      car.progWindow.t += dt;
      if (car.progWindow.t >= 10) {
        if (car.progress - car.progWindow.progress < 100) {
          respawnCar(race, car);
          race.events.push({ type: 'respawn', car });
        }
        car.progWindow = { t: 0, progress: car.progress };
      }
    }

    // --- player finishes ------------------------------------------------------
    if (p.finished && race.state === 'racing') {
      race.state = 'finished';
      race.finishT = 0;
      const second = order[1];
      const margin = second && second.finished ? second.finishTime - p.finishTime : null;
      race.winMargin = margin;
      race.playerResult = buildResult(race, margin);
      race.events.push({ type: 'player-finish', result: race.playerResult });
    }
  }

  // --- finish: let the field settle, then close ------------------------------
  if (race.state === 'finished') {
    race.finishT += dt;
    const allDone = race.cars.every((c) => c.finished);
    if (allDone || race.finishT > FINISH_FREEZE_SECONDS) {
      for (const car of race.cars) {
        if (!car.finished) {
          car.finished = true;
          car.finishTime = race.raceTime;
        }
      }
      sortPositions(race);
      race.over = true;
      // Rebuild the result now: every car has a finish time, so the gaps
      // in the standings table are real instead of blank.
      race.playerResult = buildResult(race, race.winMargin ?? null);
      race.events.push({ type: 'race-over', result: race.playerResult });
    }
  }
}
