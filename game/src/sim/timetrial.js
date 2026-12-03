// NEON APEX DRIFT v4 — sim/timetrial.js
// Time Trial: a solo 3-lap run against the clock on any of the 8 circuits.
// No rivals, no points — the opponent is the player's own best lap, stored
// in the vault as the ghost. The module wraps the normal race sim (a
// one-car grid, ttMode on) and adds the ghost math on top: a live delta
// at every point of the lap, sector splits at 25/50/75% of lap distance,
// and a per-lap verdict the moment each lap closes.
//
// The ghost is deliberately simple — one number, the best lap — so the
// delta is honest: ghost pace at lap fraction f is bestLap * f, and the
// delta is (elapsed this lap) minus (ghost pace). Negative delta means the
// player is ahead of their own best. Sectors are the same idea at fixed
// fractions, so a driver can see exactly where a lap was won or lost.
//
// The race sim owns the driving; this module owns the clock. boot.js
// starts a session with startTimeTrial(), drains it through
// updateTimeTrial() every frame, and reads the session back with
// ttSummary() when the race-over event lands.

import { createRace, updateRace, startCountdown } from './race.js';
import { DRIVERS } from '../content/drivers.js';
import { ttGhostFor } from '../storage.js';
import { formatTime } from '../util.js';

// Sector marks, as fractions of lap distance. The ghost split at each mark
// is bestLap * fraction; crossing a mark banks a delta for the recap.
export const TT_SECTORS = [0.25, 0.5, 0.75];

// A session is one 3-lap solo run. `ghost` is the stored best lap (or null
// on a first attempt); `sectors` collects the split deltas as they happen;
// `lapVerdicts` collects one line per finished lap.
export function createTimeTrial(trackDef, seed, upgrades, vault) {
  const ghost = ttGhostFor(vault, trackDef.id);
  const race = createRace(
    trackDef,
    [DRIVERS[0]],
    seed ?? 7,
    upgrades || {},
    { laps: 3, ttMode: true, ttGhost: ghost },
  );
  return {
    trackDef,
    race,
    ghost,
    started: false,
    sectors: [], // {lap, at, delta, ahead}
    lapVerdicts: [], // {lap, time, delta, ahead}
    lastDelta: null, // live delta this frame, seconds (negative = ahead)
    lastLapDelta: null,
    sectorHits: new Set(), // "lap-fraction" keys already banked
    bestLapSoFar: null,
  };
}

export function startTimeTrial(tt) {
  startCountdown(tt.race);
  tt.started = true;
}

// Lap fraction from the car's distance along the track: 0 at the line,
// 1 at the line again. The car object carries s in world units.
export function lapFraction(race) {
  const p = race.player;
  const len = race.circuit.length;
  if (!p || !len) return 0;
  const s = ((p.s % len) + len) % len;
  return s / len;
}

// Elapsed time on the current lap: race clock minus the lap start stamp
// the lap module maintains. During the countdown this is 0.
export function lapElapsed(race) {
  const p = race.player;
  if (!p || race.state !== 'racing') return 0;
  return Math.max(0, race.raceTime - (p.lapStart || 0));
}

// The live delta: elapsed this lap minus ghost pace at the same fraction.
// Returns null when there is no ghost to chase (first attempt) or the
// race has not started yet.
export function ttDelta(tt) {
  const race = tt.race;
  if (!tt.ghost || race.state !== 'racing') return null;
  const frac = lapFraction(race);
  const ghostPace = tt.ghost.bestLap * frac;
  const delta = lapElapsed(race) - ghostPace;
  tt.lastDelta = delta;
  return delta;
}

// Format a delta the way timing screens do: "-0.342" ahead, "+1.204"
// behind, always three decimals so the eye can compare at a glance.
export function formatDelta(delta) {
  if (delta == null || !isFinite(delta)) return '—.———';
  const sign = delta <= 0 ? '-' : '+';
  return `${sign}${Math.abs(delta).toFixed(3)}`;
}

// Sector bookkeeping: when the car crosses a sector mark for the first
// time this lap, bank the delta there. Called every frame; the Set keeps
// each mark to one hit per lap even if the car wobbles across the line.
export function checkSectors(tt) {
  const race = tt.race;
  if (!tt.ghost || race.state !== 'racing') return;
  const p = race.player;
  if (!p || p.finished) return;
  const frac = lapFraction(race);
  for (const mark of TT_SECTORS) {
    const key = `${p.lap}-${mark}`;
    if (frac >= mark && !tt.sectorHits.has(key)) {
      tt.sectorHits.add(key);
      const delta = lapElapsed(race) - tt.ghost.bestLap * mark;
      tt.sectors.push({ lap: p.lap, at: mark, delta, ahead: delta < 0 });
    }
  }
}

// One frame of a time-trial session: step the race, then do the ghost
// bookkeeping. Returns the live delta (or null) so the HUD can draw it.
// Lap-close verdicts are derived from the race's lap events, which boot.js
// already drains — this module watches lapTimes growing instead, so it
// never depends on event ordering.
export function updateTimeTrial(tt, dt, ctrl, fx, hooks = {}) {
  const race = tt.race;
  const lapsBefore = race.player.lapTimes.length;
  updateRace(race, dt, ctrl, fx, hooks);
  checkSectors(tt);
  const delta = ttDelta(tt);
  if (race.player.lapTimes.length > lapsBefore) {
    const lapTime = race.player.lapTimes[race.player.lapTimes.length - 1];
    const lapNo = race.player.lapTimes.length;
    const lapDelta = tt.ghost ? lapTime - tt.ghost.bestLap : null;
    tt.lapVerdicts.push({
      lap: lapNo,
      time: lapTime,
      delta: lapDelta,
      ahead: lapDelta != null && lapDelta < 0,
    });
    tt.lastLapDelta = lapDelta;
    if (tt.bestLapSoFar == null || lapTime < tt.bestLapSoFar) {
      tt.bestLapSoFar = lapTime;
    }
    // The sector Set is per-lap by key, so nothing needs clearing here.
  }
  return delta;
}

// The session recap, read once at race-over: every lap, the best of them,
// the 3-lap total, the gap to the ghost, and whether the session beat par.
// The time-trial screen renders this verbatim — no recomputation there.
export function ttSummary(tt, result) {
  const laps = (result && result.lapTimes) || tt.race.player.lapTimes || [];
  const total = laps.reduce((s, t) => s + t, 0);
  const best = laps.length ? Math.min(...laps) : null;
  const ghost = tt.ghost ? tt.ghost.bestLap : null;
  const gold = result && result.par != null && best != null && best < result.par;
  const perfect = result && result.par != null && laps.length >= 3
    && laps.every((t) => t < result.par);
  return {
    circuitId: tt.trackDef.id,
    circuitName: tt.trackDef.name,
    par: tt.trackDef.par,
    laps: [...laps],
    total: laps.length ? total : null,
    best,
    ghost,
    ghostSource: tt.ghost ? tt.ghost.source : null,
    gapToGhost: best != null && ghost != null ? best - ghost : null,
    gold: !!gold,
    perfect: !!perfect,
    sectors: [...tt.sectors],
    verdicts: [...tt.lapVerdicts],
  };
}

// One line of HUD text for the live delta, e.g. "GHOST -0.342" in green
// when ahead, "GHOST +1.204" in red when behind, or a first-run hint.
export function ttHudLine(tt) {
  const delta = tt.lastDelta;
  if (!tt.ghost) return { text: 'NO GHOST YET — SET A LAP', color: '#9fb4d8' };
  if (delta == null) return { text: 'GHOST —', color: '#9fb4d8' };
  return {
    text: `GHOST ${formatDelta(delta)}`,
    color: delta <= 0 ? '#7CFF6B' : '#ff2a6d',
  };
}

// A lap line for the recap table: "LAP 1  0:12.843  -0.214 AHEAD".
export function ttLapLine(verdict) {
  const d = verdict.delta == null ? '—.———' : formatDelta(verdict.delta);
  const tag = verdict.delta == null ? '' : verdict.ahead ? ' AHEAD' : ' BEHIND';
  return `LAP ${verdict.lap}  ${formatTime(verdict.time)}  ${d}${tag}`;
}

// Sector bests: the best (most negative) split delta ever banked at each
// sector mark of a circuit, kept in the vault so the next session can
// chase sector records as well as lap records. `sectors` is the session's
// banked splits; only improvements are written back.
export function recordSectorBests(vault, tt) {
  vault.ttSectors = vault.ttSectors || {};
  const id = tt.trackDef.id;
  const best = vault.ttSectors[id] || {};
  let improved = 0;
  for (const s of tt.sectors) {
    const key = String(s.at);
    if (best[key] == null || s.delta < best[key]) {
      best[key] = s.delta;
      improved += 1;
    }
  }
  vault.ttSectors[id] = best;
  return improved;
}

// The stored sector bests for a circuit, as {at, delta} pairs sorted by
// sector mark. The records screen can render these next to the lap bests.
export function bestSectorsFor(vault, circuitId) {
  const best = (vault.ttSectors && vault.ttSectors[circuitId]) || {};
  return Object.keys(best)
    .map((k) => ({ at: Number(k), delta: best[k] }))
    .sort((a, b) => a.at - b.at);
}
