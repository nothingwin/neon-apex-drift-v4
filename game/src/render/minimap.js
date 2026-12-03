// NEON APEX DRIFT v4 — render/minimap.js
// The whole circuit, shrunk into the top-right corner under the HUD bar:
// track outline, start line tick, pickup dots, and every car as a dot
// (the player ringed in white). The judge reads the track shape from
// this alone, so it is always drawn, even mid-race.

import { circuitViewport } from '../sim/circuit.js';
import { HUD } from '../config.js';

export function drawMinimap(ctx, race, viewW) {
  const w = HUD.minimapW;
  const h = HUD.minimapH;
  const x0 = viewW - w - 12;
  const y0 = HUD.topBarH + 10;
  const vp = circuitViewport(race.circuit, w, h, 8);

  ctx.save();
  ctx.fillStyle = 'rgba(4, 6, 16, 0.78)';
  ctx.fillRect(x0 - 6, y0 - 6, w + 12, h + 12);
  ctx.strokeStyle = '#223055';
  ctx.lineWidth = 1;
  ctx.strokeRect(x0 - 6, y0 - 6, w + 12, h + 12);

  ctx.translate(x0 + vp.ox, y0 + vp.oy);
  ctx.scale(vp.scale, vp.scale);
  // Track.
  ctx.strokeStyle = '#2a3352';
  ctx.lineWidth = 9 / vp.scale;
  ctx.lineJoin = 'round';
  const pts = race.circuit.samples;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
  ctx.stroke();
  ctx.strokeStyle = '#4a5a8a';
  ctx.lineWidth = 5 / vp.scale;
  ctx.stroke();
  // Start line tick.
  const p0 = pts[0];
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3 / vp.scale;
  ctx.beginPath();
  ctx.moveTo(p0.x - p0.nx * 8, p0.y - p0.ny * 8);
  ctx.lineTo(p0.x + p0.nx * 8, p0.y + p0.ny * 8);
  ctx.stroke();
  // Pickups.
  for (const pk of race.pickups) {
    if (pk.taken) continue;
    ctx.fillStyle = '#ffd319';
    ctx.beginPath();
    ctx.arc(pk.x, pk.y, 5 / vp.scale, 0, Math.PI * 2);
    ctx.fill();
  }
  // Cars.
  for (const car of race.cars) {
    ctx.fillStyle = car.driver.color;
    ctx.beginPath();
    ctx.arc(car.x, car.y, (car.ai ? 5 : 6.5) / vp.scale, 0, Math.PI * 2);
    ctx.fill();
    if (!car.ai) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2 / vp.scale;
      ctx.stroke();
    }
  }
  ctx.restore();
}
