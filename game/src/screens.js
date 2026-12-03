// NEON APEX DRIFT v4 — screens.js
// The race scene renderer: background sky, then the world through the
// follow camera (ground, decor, track, skid marks, pickups, gantry,
// cars, particles), then screen-space speed effects, callouts, HUD,
// minimap and standings. The title screen reuses it for the demo race
// with the HUD switched off.

import { drawBackground } from './render/background.js';
import { buildDecor, drawDecor } from './render/decor.js';
import { buildTrackPaths, drawTrack } from './render/track.js';
import { drawCar, drawPickup } from './render/cars.js';
import { drawSkids } from './render/skidmarks.js';
import { drawParticles } from './render/particles.js';
import { drawSpeedFx } from './render/speedfx.js';
import { drawCallouts, drawToasts, drawFlashes, drawCountdown } from './render/callouts.js';
import { drawHud } from './render/hud.js';
import { drawMinimap } from './render/minimap.js';
import { drawStandings } from './render/standings.js';
import { drawStartGantry, drawChevrons } from './render/finishline.js';
import { drawCountdownIntro } from './ui/countdown.js';
import { drawFeatBanner } from './ui/toasts.js';
import { cameraApply } from './camera.js';

function ensureRaceArt(race) {
  if (!race.trackPaths) race.trackPaths = buildTrackPaths(race.circuit);
  if (!race.decor) race.decor = buildDecor(race.circuit);
  if (!race.chevrons) {
    // The two hardest corners, one per half of the lap.
    const pts = race.circuit.samples;
    const half = Math.floor(pts.length / 2);
    let best1 = 0;
    let best2 = 0;
    let s1 = 0;
    let s2 = 0;
    for (let i = 0; i < half; i++) {
      if (Math.abs(pts[i].curv) > best1) { best1 = Math.abs(pts[i].curv); s1 = pts[i].dist; }
    }
    for (let i = half; i < pts.length; i++) {
      if (Math.abs(pts[i].curv) > best2) { best2 = Math.abs(pts[i].curv); s2 = pts[i].dist; }
    }
    // Direction: chevrons point into the bend; use the sign of curvature.
    const idxAt = (s) => Math.max(0, Math.floor((s / race.circuit.length) * pts.length));
    race.chevrons = [
      { s: s1 - 160, dir: pts[idxAt(s1)].curv > 0 ? -1 : 1 },
      { s: s2 - 160, dir: pts[idxAt(s2)].curv > 0 ? -1 : 1 },
    ];
  }
}

export function drawRaceScene(ctx, G, opts = {}) {
  const race = G.race;
  if (!race) return;
  const hud = opts.hud !== false;
  const cam = G.camera;
  ensureRaceArt(race);

  drawBackground(ctx, race.circuit, G.viewW, G.viewH, G.time);

  ctx.save();
  cameraApply(ctx, cam, G.viewW, G.viewH, G.time);
  // Ground plane: a dark field under everything the camera can see.
  const vw = G.viewW / cam.zoom + 120;
  const vh = G.viewH / cam.zoom + 120;
  ctx.fillStyle = '#070a16';
  ctx.fillRect(cam.x - vw / 2, cam.y - vh / 2, vw, vh);

  drawDecor(ctx, race.decor, cam, G.viewW, G.viewH);
  drawTrack(ctx, race.circuit, race.trackPaths, G.time);
  drawSkids(ctx, G.fx.skids);
  for (const pk of race.pickups) {
    if (!pk.taken) drawPickup(ctx, pk, G.time);
  }
  drawStartGantry(ctx, race.circuit);
  for (const ch of race.chevrons) drawChevrons(ctx, race.circuit, ch.s, ch.dir);
  // Cars: backmarkers first, player last so the player is always on top.
  const cars = [...race.cars].sort((a, b) => a.position - b.position);
  for (const car of cars) drawCar(ctx, car, G.time, !car.ai);
  drawParticles(ctx, G.fx.particles);
  ctx.restore();

  drawSpeedFx(ctx, race.player, G.viewW, G.viewH, G.time);
  drawFlashes(ctx, G.fx.flashes, G.viewW, G.viewH);
  drawCallouts(ctx, G.fx.callouts, G.viewW, G.viewH);
  drawToasts(ctx, G.fx.toasts, G.viewW, G.viewH);
  if (hud) {
    drawHud(ctx, G);
    drawMinimap(ctx, race, G.viewW);
    drawStandings(ctx, race, G.viewH);
    drawCountdown(ctx, race, G.viewW, G.viewH);
    drawCountdownIntro(ctx, G);
  }
  drawFeatBanner(ctx, G, G.dt);
}
