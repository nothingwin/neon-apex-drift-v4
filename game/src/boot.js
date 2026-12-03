// NEON APEX DRIFT v4 — boot.js
// Bootstrap and game loop: builds the shared state object G, wires the
// screens together (title → setup → race → results → garage → champion),
// drains race events into sounds/callouts/camera kicks, runs the demo
// race behind the title, and renders one screen per frame. Staged
// screenshot mode (?shot=1..4) builds a frozen scene and renders it
// without advancing the simulation.

import { VIEW_W, VIEW_H, POINTS_TABLE } from './config.js';
import { createInput } from './input.js';
import { loadVault, saveVault, recordRace, recordTimeTrial } from './storage.js';
import { createCamera, cameraFocus, cameraSnap, cameraKick } from './camera.js';
import { createFx, updateFx, addCallout, addToast, addFlash, burstConfetti, spawnParticles } from './fx.js';
import { createRace, updateRace, startCountdown } from './sim/race.js';
import { createAutopilot } from './sim/rivals.js';
import { respawnCar } from './sim/physics.js';
import { updateWeather } from './sim/weather.js';
import { createTimeTrial, updateTimeTrial, ttSummary, ttHudLine, recordSectorBests } from './sim/timetrial.js';
import { resultFeats, careerFeats } from './sim/feats.js';
import { makeRng } from './rng.js';
import { CIRCUITS } from './content/circuits.js';
import { DRIVERS, gridOrder } from './content/drivers.js';
import { ensureAudio, setMuted } from './audio/synth.js';
import { createEngineAudio, startEngineAudio, updateEngineAudio } from './audio/engine.js';
import { createMusic, startMusic, setMusicMode, setMusicTrack } from './audio/music.js';
import {
  sfxCount, sfxGo, sfxOvertake, sfxWhoosh, sfxPhotoFinish, sfxFeatFanfare,
  sfxWeatherShift, sfxPickup, sfxLap, sfxCollision, sfxWall,
  sfxWin, sfxFeat, sfxTtBeep, sfxTtSector, sfxNewPickup, sfxGhostPhase,
} from './audio/sfx.js';
import { drawRaceScene } from './screens.js';
import { drawTtHud } from './render/tthud.js';
import { drawTitle } from './ui/title.js';
import { drawSetup } from './ui/setup.js';
import { drawTimeTrial } from './ui/timetrial.js';
import { drawDrivers } from './ui/drivers.js';
import { drawRecords } from './ui/records.js';
import { drawGarage } from './ui/garage.js';
import { drawPause } from './ui/pause.js';
import { drawResults } from './ui/results.js';
import { drawChampion } from './ui/champion.js';
import { drawHowto } from './ui/howto.js';
import { buildShot } from './shots.js';
import { drawParticles } from './render/particles.js';
import { ordinal } from './util.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const G = {
  viewW: VIEW_W,
  viewH: VIEW_H,
  screen: 'title',
  time: 0,
  dt: 0,
  input: createInput(canvas),
  vault: loadVault(),
  fx: createFx(),
  camera: createCamera(),
  music: createMusic(),
  engineAudio: createEngineAudio(),
  muted: false,
  race: null,
  demoRace: null,
  demoAuto: null,
  champ: null,
  setupMode: 'quick',
  setup: { trackIdx: 0, laps: 3, picked: [], difficulty: 'pro' },
  lastResult: null,
  newFeats: [],
  featBanner: null,
  staged: 0,
  // Time trial session state: the picked circuit, the live session and
  // the recap the screen shows after the run.
  ttTrackIdx: 0,
  tt: null,
  ttSummary: null,
  ttVerdictsSeen: 0,
};

G.muted = !!G.vault.muted;
setMuted(G.muted);

// ---- audio unlock: first gesture starts the context + menu music ---------
let audioStarted = false;
function unlockAudio() {
  if (audioStarted) return;
  audioStarted = true;
  ensureAudio();
  startMusic(G.music, G.screen === 'race' ? 'race' : 'menu');
}
window.addEventListener('pointerdown', unlockAudio, { once: false });
window.addEventListener('keydown', unlockAudio, { once: false });

function toggleMute() {
  G.vault.muted = !G.vault.muted;
  G.muted = G.vault.muted;
  saveVault(G.vault);
  setMuted(G.muted);
}

// ---- race lifecycle ----------------------------------------------------------
function beginRace() {
  const race = G.race;
  startCountdown(race);
  cameraSnap(G.camera, race.player.x, race.player.y);
  G.screen = 'race';
  G.lastResult = null;
  G.newFeats = [];
  setMusicMode(G.music, 'race');
  setMusicTrack(G.music, race.trackDef.id);
  startEngineAudio(G.engineAudio);
}

G.startRace = function startRace() {
  const seed = (Math.random() * 1e9) | 0;
  if (G.setupMode === 'champ') {
    const rounds = G.setup.picked.map((i) => CIRCUITS[i]);
    G.champ = {
      rounds,
      roundIdx: 0,
      points: DRIVERS.map((d) => ({ name: d.name, short: d.short, color: d.color, pts: 0, wins: 0, isPlayer: !d.ai })),
      roundWins: 0,
      roundsPlayed: 0,
      champion: false,
      lastDelta: null,
      lastPlayerWin: false,
      lastChampionSet: false,
    };
    G.startChampRound(seed);
  } else {
    G.champ = null;
    const track = CIRCUITS[G.setup.trackIdx];
    G.race = createRace(track, gridOrder(makeRng(seed)), seed, G.vault.upgrades, {
      laps: G.setup.laps, difficulty: G.setup.difficulty, rivalId: G.vault.rival,
    });
    beginRace();
  }
};

// Time trial: a solo 3-lap run on the picked circuit, ghost included.
// Reuses beginRace (countdown, camera, music) — the race it starts is a
// one-car grid with ttMode on, so finishRace takes the TT branch.
G.startTimeTrial = function startTimeTrial() {
  const seed = (Math.random() * 1e9) | 0;
  const track = CIRCUITS[G.ttTrackIdx ?? 0];
  G.champ = null;
  G.ttSummary = null;
  G.ttVerdictsSeen = 0;
  G.tt = createTimeTrial(track, seed, G.vault.upgrades, G.vault);
  G.race = G.tt.race;
  beginRace();
};

G.startChampRound = function startChampRound(seed) {
  const s = seed ?? ((Math.random() * 1e9) | 0);
  const track = G.champ.rounds[G.champ.roundIdx];
  G.race = createRace(track, gridOrder(makeRng(s)), s, G.vault.upgrades, {
    laps: 3, champ: G.champ, difficulty: G.setup.difficulty, rivalId: G.vault.rival,
  });
  beginRace();
};

G.restartRace = function restartRace() {
  const c = G.champ;
  if (G.race && G.race.ttMode) {
    // A time-trial restart re-runs the same circuit solo, ghost included.
    G.startTimeTrial();
    return;
  }
  if (c && c.lastDelta) {
    // Replay the round that just ended: roll its points back first.
    for (const d of c.lastDelta) {
      const e = c.points.find((p) => p.short === d.short);
      if (e) {
        e.pts -= d.pts;
        if (d.win) e.wins -= 1;
      }
    }
    if (c.lastPlayerWin) c.roundWins -= 1;
    if (c.lastChampionSet) {
      c.champion = false;
      G.vault.championships = Math.max(0, G.vault.championships - 1);
      saveVault(G.vault);
    }
    c.roundsPlayed -= 1;
    c.roundIdx -= 1;
    c.lastDelta = null;
    c.lastPlayerWin = false;
    c.lastChampionSet = false;
    G.startChampRound();
    return;
  }
  if (c) {
    G.startChampRound();
    return;
  }
  const track = G.race ? G.race.trackDef : CIRCUITS[0];
  const laps = G.race ? G.race.laps : 3;
  const seed = (Math.random() * 1e9) | 0;
  G.race = createRace(track, gridOrder(makeRng(seed)), seed, G.vault.upgrades, {
    laps, difficulty: G.setup.difficulty, rivalId: G.vault.rival,
  });
  beginRace();
};

G.quitToTitle = function quitToTitle() {
  G.race = null;
  G.champ = null;
  G.screen = 'title';
  setMusicMode(G.music, 'menu');
  ensureDemo();
};

// ---- demo race behind the title ----------------------------------------------
function ensureDemo() {
  if (G.demoRace && !G.demoRace.over) return;
  const seed = (Math.random() * 1e9) | 0;
  G.demoRace = createRace(CIRCUITS[0], gridOrder(makeRng(seed)), seed, {}, { laps: 3 });
  G.demoAuto = createAutopilot(G.demoRace.player, G.demoRace, seed + 5);
  cameraSnap(G.camera, G.demoRace.player.x, G.demoRace.player.y);
}

// ---- race events → sound, callouts, camera ------------------------------------
let lastWallSfx = 0;

function drainRaceEvents(race) {
  for (const ev of race.events) {
    switch (ev.type) {
      case 'count':
        if (race.ttMode) sfxTtBeep(ev.n);
        else sfxCount(ev.n);
        break;
      case 'go':
        sfxGo();
        addCallout(G.fx, 'GO!', '', '#7CFF6B');
        addFlash(G.fx, '#ffffff', 0.3);
        break;
      case 'overtake':
        if (ev.car === race.player) {
          sfxOvertake();
          sfxWhoosh();
          addCallout(G.fx, ev.text, `+${ev.pts} PTS`, '#22e6ff');
          cameraKick(G.camera, 0.16);
        }
        break;
      case 'weather-shift':
        sfxWeatherShift();
        addCallout(G.fx, 'WEATHER SHIFT!', ev.label, '#3fa9ff');
        addToast(G.fx, `${ev.label} — grip changed, adapt your braking`);
        addFlash(G.fx, '#3fa9ff', 0.25);
        break;
      case 'lap':
        if (ev.car === race.player) {
          sfxLap();
          const label = ev.car.lap >= race.laps ? 'FINAL LAP' : `LAP ${ev.car.lap}`;
          addCallout(G.fx, label, ev.clean ? 'CLEAN LAP +150' : formatLapTime(ev.car), '#ffffff');
        }
        break;
      case 'pickup':
        if (ev.car === race.player) {
          // The four new pickups get their own sting; GHOST gets a shimmer.
          if (ev.def.id === 'rocket' || ev.def.id === 'magnet' || ev.def.id === 'chrono' || ev.def.id === 'ghost') {
            sfxNewPickup();
            if (ev.def.id === 'ghost') sfxGhostPhase();
          } else {
            sfxPickup();
          }
          addToast(G.fx, `${ev.def.name} — ${ev.def.desc}`);
        }
        break;
      case 'collision':
        if (ev.a === race.player || ev.b === race.player) {
          sfxCollision(ev.force);
          cameraKick(G.camera, 0.32);
          spawnParticles(G.fx, 'spark', ev.x, ev.y, { count: 10, speed: 220, life: 0.5, size: 2, color: '#ffd319' });
        }
        break;
      case 'respawn':
        if (ev.car === race.player) addToast(G.fx, 'RESPAWNED ON THE RACING LINE (R)');
        break;
      case 'player-finish': {
        const r = ev.result;
        // v4: a win by under half a second gets the photo-finish sting.
        if (r.position === 1 && r.winMargin != null && r.winMargin < 0.5) sfxPhotoFinish();
        else if (r.position === 1) sfxWin();
        else sfxLap();
        addCallout(G.fx, 'FINISH!', `${ordinal(r.position).toUpperCase()} PLACE`, r.position === 1 ? '#ffd319' : '#ffffff');
        burstConfetti(G.fx, race.player.x, race.player.y - 30, 90);
        break;
      }
      case 'race-over':
        finishRace(ev.result);
        break;
      default:
        break;
    }
  }
  race.events.length = 0;
}

function formatLapTime(car) {
  return car.lastLap ? `LAP ${car.lastLap.toFixed(2)}s` : '';
}

function finishRace(result) {
  // Time trial finishes here, not in the championship flow: a solo run
  // must not count as a race win, a podium or championship points. It
  // records the TT bests, unlocks the TT feats, logs the session in the
  // history and hands the recap to the time-trial screen.
  if (result.ttMode) {
    const improved = recordTimeTrial(G.vault, result);
    if (G.tt) recordSectorBests(G.vault, G.tt);
    G.ttSummary = G.tt ? ttSummary(G.tt, result) : null;
    if (G.ttSummary) {
      G.ttSummary.improved = improved;
      // A new best lap is worth a sector chime on the recap screen.
      if (improved.lap) sfxTtSector(true);
    }
    const newly = [];
    for (const feat of [...resultFeats(result), ...careerFeats(G.vault, null)]) {
      if (!G.vault.feats[feat.id]) {
        G.vault.feats[feat.id] = true;
        newly.push(feat);
      }
    }
    G.vault.history = G.vault.history || [];
    G.vault.history.unshift({
      circuitId: result.circuitId,
      position: 1,
      bestLap: result.bestLap || null,
      tt: true,
      raceTime: result.raceTime || null,
      when: Date.now(),
    });
    if (G.vault.history.length > 20) G.vault.history.length = 20;
    saveVault(G.vault);
    G.newFeats = newly;
    if (newly.length > 0) {
      G.featBanner = { feat: newly[0], t: 0 };
      sfxFeatFanfare();
    }
    G.lastResult = result;
    G.screen = 'timetrial';
    setMusicMode(G.music, 'menu');
    return;
  }
  const c = G.champ;
  if (c) {
    c.lastDelta = result.standings.map((row) => ({
      short: row.short, pts: POINTS_TABLE[row.position - 1], win: row.position === 1,
    }));
    for (const row of result.standings) {
      const e = c.points.find((p) => p.short === row.short);
      if (e) {
        e.pts += POINTS_TABLE[row.position - 1];
        if (row.position === 1) e.wins += 1;
      }
    }
    c.roundsPlayed += 1;
    c.lastPlayerWin = result.position === 1;
    if (result.position === 1) c.roundWins += 1;
    c.roundIdx += 1;
    c.lastChampionSet = false;
    if (c.roundIdx >= 3) {
      const order = [...c.points].sort((a, b) => b.pts - a.pts);
      c.champion = order[0].isPlayer;
      if (c.champion) {
        c.lastChampionSet = true;
        G.vault.championships += 1;
        saveVault(G.vault);
      }
    }
  }
  const newly = recordRace(G.vault, result, (vault, res) => [
    ...resultFeats(res),
    ...careerFeats(vault, c),
  ]);
  // v4: the season rival follows the player — in a championship it is the
  // AI leading the points; in a quick race it is whoever finished right
  // ahead of the player. The next race measures the player against them.
  if (c) {
    const order = [...c.points].sort((a, b) => b.pts - a.pts);
    const leader = order.find((e) => !e.isPlayer);
    if (leader) {
      const d = DRIVERS.find((x) => x.short === leader.short);
      if (d) G.vault.rival = d.id;
    }
  } else if (result.position > 1 && result.standings[result.position - 2]) {
    const ahead = result.standings[result.position - 2];
    const d = DRIVERS.find((x) => x.short === ahead.short);
    if (d) G.vault.rival = d.id;
  }
  saveVault(G.vault);
  G.newFeats = newly;
  if (newly.length > 0) {
    G.featBanner = { feat: newly[0], t: 0 };
    sfxFeatFanfare();
  }
  G.lastResult = result;
  G.screen = 'results';
  setMusicMode(G.music, 'menu');
}

// ---- per-frame update ---------------------------------------------------------
function update(dt) {
  if (G.input.wasPressed('mute')) toggleMute();

  if (G.screen === 'title') {
    ensureDemo();
    const demo = G.demoRace;
    if (demo && !demo.over) {
      const pc = G.demoAuto.update(dt);
      updateRace(demo, dt, pc, G.fx, { vault: { feats: {} } });
      demo.events.length = 0;
      cameraFocus(G.camera, demo.player.x, demo.player.y, demo.player.speed, dt);
      updateWeather(demo.weather, G.fx, G.camera, VIEW_W, VIEW_H, dt);
    } else {
      ensureDemo();
    }
    updateFx(G.fx, dt);
    return;
  }

  if (G.screen === 'race') {
    const race = G.race;
    if (!race) {
      G.screen = 'title';
      return;
    }
    if (G.input.wasPressed('pause')) {
      G.screen = 'pause';
      return;
    }
    if (G.input.wasPressed('respawn')) respawnCar(race, race.player);
    const ctrl = {
      up: G.input.state.up, down: G.input.state.down,
      left: G.input.state.left, right: G.input.state.right,
      boost: G.input.state.boost,
    };
    const hooks = {
      vault: G.vault,
      onUnlock: (feat) => {
        G.featBanner = { feat, t: 0 };
        sfxFeat();
      },
    };
    // Time trial steps through the ghost module (same race sim underneath,
    // plus live delta and sector bookkeeping); every other mode is the
    // plain race sim.
    if (race.ttMode && G.tt) {
      updateTimeTrial(G.tt, dt, ctrl, G.fx, hooks);
      // A lap just closed: chime up when it beat the ghost, down when not.
      if (G.tt.lapVerdicts.length > G.ttVerdictsSeen) {
        const v = G.tt.lapVerdicts[G.tt.lapVerdicts.length - 1];
        G.ttVerdictsSeen = G.tt.lapVerdicts.length;
        if (v.delta != null) sfxTtSector(v.ahead);
      }
    } else {
      updateRace(race, dt, ctrl, G.fx, hooks);
    }
    drainRaceEvents(race);
    const p = race.player;
    if (p.wallTouch && Math.abs(p.speed) > 120 && G.time - lastWallSfx > 0.3) {
      lastWallSfx = G.time;
      sfxWall();
      cameraKick(G.camera, 0.12);
    }
    cameraFocus(G.camera, p.x, p.y, p.speed, dt);
    updateWeather(race.weather, G.fx, G.camera, VIEW_W, VIEW_H, dt);
    updateEngineAudio(G.engineAudio, p, race.trackDef.weather, race.state === 'racing', dt);
    updateFx(G.fx, dt);
    return;
  }

  if (G.screen === 'champion' && G.champ && G.champ.champion && Math.random() < 0.12) {
    burstConfetti(G.fx, Math.random() * VIEW_W, -10, 6);
  }
  updateFx(G.fx, dt);
}

// ---- per-frame render -----------------------------------------------------------
function render() {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  switch (G.screen) {
    case 'title': {
      const saved = G.race;
      G.race = G.demoRace;
      if (G.demoRace) drawRaceScene(ctx, G, { hud: false });
      G.race = saved;
      drawTitle(ctx, G);
      break;
    }
    case 'setup':
      drawSetup(ctx, G);
      break;
    case 'timetrial':
      drawTimeTrial(ctx, G);
      break;
    case 'drivers':
      drawDrivers(ctx, G);
      break;
    case 'records':
      drawRecords(ctx, G);
      break;
    case 'garage':
      drawGarage(ctx, G);
      break;
    case 'race':
      drawRaceScene(ctx, G, { hud: true });
      // Time trial: the live ghost delta, bar and lap chips.
      if (G.tt && G.race && G.race.ttMode) drawTtHud(ctx, G.tt, VIEW_W);
      break;
    case 'pause':
      drawRaceScene(ctx, G, { hud: true });
      drawPause(ctx, G);
      break;
    case 'results':
      drawResults(ctx, G);
      break;
    case 'champion':
      drawChampion(ctx, G);
      drawParticles(ctx, G.fx.particles);
      break;
    case 'howto':
      drawHowto(ctx, G);
      break;
    default:
      drawTitle(ctx, G);
      break;
  }
  if (statusEl) {
    const race = G.race;
    statusEl.textContent = G.staged
      ? `STAGED SHOT ${G.staged} — frozen frame`
      : G.screen === 'race' && race
        ? `${race.trackDef.name} · LAP ${Math.min(race.player.lap, race.laps)}/${race.laps} · P${race.player.position}/${race.cars.length} · ${race.player.score.toLocaleString('en-US')} PTS`
        : `NEON APEX DRIFT v4 — ${G.screen}`;
  }
}

// ---- main loop -------------------------------------------------------------------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
  last = now;
  G.time += dt;
  G.dt = dt;
  if (!G.staged) {
    update(dt);
  } else {
    // Frozen staged frame: nothing advances, the scene just renders.
    G.dt = 0;
  }
  render();
  G.input.endFrame();
  requestAnimationFrame(frame);
}

// ---- staged mode -------------------------------------------------------------------
const params = new URLSearchParams(window.location.search);
const shotParam = parseInt(params.get('shot') || '0', 10);
if (shotParam >= 1 && shotParam <= 4) {
  buildShot(G, shotParam);
  window.__shotReady = true;
} else {
  ensureDemo();
}

// Debug handle (read-only state inspection from the console / test scripts).
window.__apex = G;

requestAnimationFrame(frame);
