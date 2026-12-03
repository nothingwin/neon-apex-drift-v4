// NEON APEX DRIFT v4 — ui/countdown.js
// The pre-race intro card, drawn over the track while the lights count
// down: round number (championship), circuit name, weather and grip, laps,
// and the grid reminder — P8, fight forward. It fades out as the lights
// go green.

import { weatherById } from '../content/weather.js';
import { clamp } from '../util.js';

export function drawCountdownIntro(ctx, G) {
  const race = G.race;
  if (!race || race.state !== 'countdown') return;
  const { viewW, viewH } = G;
  const fade = clamp(race.countT / 1.2, 0, 1);
  const w = weatherById(race.trackDef.weather);
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const cx = viewW / 2;
  const cy = viewH * 0.62;
  ctx.fillStyle = 'rgba(4, 6, 16, 0.78)';
  ctx.fillRect(cx - 260, cy - 74, 520, 148);
  ctx.strokeStyle = '#22e6ff';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - 260, cy - 74, 520, 148);
  ctx.font = 'bold 15px monospace';
  ctx.fillStyle = '#ffd319';
  const roundLabel = G.champ
    ? `CHAMPIONSHIP · ROUND ${G.champ.roundIdx + 1} OF 3`
    : 'QUICK RACE';
  ctx.fillText(roundLabel, cx, cy - 52);
  ctx.font = 'bold 30px monospace';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(race.trackDef.name, cx, cy - 18);
  ctx.font = '14px monospace';
  ctx.fillStyle = '#c8d4e8';
  ctx.fillText(
    `${w.icon} ${w.label} · GRIP ${Math.round(race.trackDef.grip * 100)}% · ${race.laps} LAPS · ${race.cars.length} DRIVERS`,
    cx, cy + 14,
  );
  ctx.font = 'bold 15px monospace';
  ctx.fillStyle = '#ff2a6d';
  ctx.fillText('YOU START P8 — FIGHT FORWARD', cx, cy + 44);
  ctx.restore();
}
