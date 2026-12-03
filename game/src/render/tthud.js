// NEON APEX DRIFT v4 — render/tthud.js
// The time-trial HUD: everything a solo run needs on top of the normal
// race HUD, drawn by boot.js after the race scene. Three pieces:
//
//  1. The live ghost delta, top-centre: "GHOST -0.342" in green while the
//     player is ahead of their own best lap, red while behind, grey on a
//     first attempt with no ghost to chase.
//  2. The ghost bar: a horizontal bar under the delta showing lap progress
//     against the ghost — the filled part is the player's lap fraction,
//     the marker is where the ghost would be at the same race time, so
//     the gap is visible at a glance without reading numbers.
//  3. The lap chips: one chip per finished lap with its time and delta,
//     so the session's story accumulates on screen instead of living only
//     in the recap.
//
// All three read the session object from sim/timetrial.js and nothing
// else; the module never touches the vault or the race sim directly.

import { ttHudLine, lapFraction, lapElapsed, formatDelta } from '../sim/timetrial.js';
import { formatTime } from '../util.js';

const BAR_W = 360;
const BAR_H = 10;

export function drawTtHud(ctx, tt, viewW) {
  const race = tt.race;
  if (!race || race.state !== 'racing') return;
  const cx = viewW / 2;

  // 1. Live delta, top-centre.
  const line = ttHudLine(tt);
  ctx.save();
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(0,0,0,0.9)';
  ctx.strokeText(line.text, cx, 30);
  ctx.fillStyle = line.color;
  ctx.fillText(line.text, cx, 30);

  // 2. Ghost bar: player progress vs ghost position at the same clock.
  const bx = cx - BAR_W / 2;
  const by = 48;
  const frac = lapFraction(race);
  ctx.fillStyle = 'rgba(10, 14, 32, 0.85)';
  ctx.fillRect(bx - 2, by - 2, BAR_W + 4, BAR_H + 4);
  ctx.strokeStyle = '#223055';
  ctx.lineWidth = 1;
  ctx.strokeRect(bx - 2, by - 2, BAR_W + 4, BAR_H + 4);
  // Player progress: cyan fill from the left.
  ctx.fillStyle = '#22e6ff';
  ctx.fillRect(bx, by, BAR_W * frac, BAR_H);
  // Ghost marker: where the ghost would be at this race time. Ghost
  // pace is bestLap * fraction, so at elapsed E the ghost's fraction is
  // E / bestLap — the marker chases the fill when the player is ahead.
  if (tt.ghost) {
    const ghostFrac = Math.min(1, lapElapsed(race) / tt.ghost.bestLap);
    const gx = bx + BAR_W * ghostFrac;
    ctx.fillStyle = '#ffd319';
    ctx.fillRect(gx - 2, by - 5, 4, BAR_H + 10);
    ctx.font = '11px monospace';
    ctx.fillStyle = '#ffd319';
    ctx.fillText('GHOST', gx, by + 24);
  }
  // Sector ticks at 25/50/75% — the same marks the session banks splits on.
  ctx.fillStyle = '#5a6a8a';
  for (const mark of [0.25, 0.5, 0.75]) {
    ctx.fillRect(bx + BAR_W * mark - 1, by - 3, 2, BAR_H + 6);
  }
  ctx.font = '11px monospace';
  ctx.fillStyle = '#9fb4d8';
  ctx.fillText('YOU', bx, by + 24);
  ctx.textAlign = 'right';
  ctx.fillText(`LAP ${Math.min(race.player.lap, race.laps)}/${race.laps}`, bx + BAR_W, by + 24);
  ctx.textAlign = 'center';

  // 3. Lap chips: finished laps, bottom-left, newest last.
  let cy = 96;
  ctx.textAlign = 'left';
  for (const v of tt.lapVerdicts) {
    const d = v.delta == null ? '—.———' : formatDelta(v.delta);
    ctx.font = 'bold 14px monospace';
    ctx.fillStyle = 'rgba(10, 14, 32, 0.85)';
    const chipW = 250;
    ctx.fillRect(16, cy - 12, chipW, 24);
    ctx.strokeStyle = v.ahead ? '#7CFF6B' : '#223055';
    ctx.strokeRect(16, cy - 12, chipW, 24);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`LAP ${v.lap}  ${formatTime(v.time)}`, 26, cy);
    ctx.fillStyle = v.delta == null ? '#9fb4d8' : v.ahead ? '#7CFF6B' : '#ff2a6d';
    ctx.textAlign = 'right';
    ctx.fillText(d, 16 + chipW - 10, cy);
    ctx.textAlign = 'left';
    cy += 30;
  }
  ctx.restore();
}

// The ghost bar's numbers, for the probe/smoke scripts: player fraction,
// ghost fraction and live delta, all in one object.
export function ttHudState(tt) {
  const race = tt.race;
  if (!race) return null;
  return {
    lap: race.player ? race.player.lap : null,
    playerFrac: lapFraction(race),
    ghostFrac: tt.ghost ? Math.min(1, lapElapsed(race) / tt.ghost.bestLap) : null,
    delta: tt.lastDelta,
    verdicts: tt.lapVerdicts.length,
  };
}
