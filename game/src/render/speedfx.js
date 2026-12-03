// NEON APEX DRIFT v4 — render/speedfx.js
// Speed you can see: streak lines that rake in from the screen edges as
// velocity rises, a boost vignette that pulses orange at full burn, and a
// low-speed calm. All screen-space, drawn after the world, before the HUD.

import { clamp } from '../util.js';

export function drawSpeedFx(ctx, player, viewW, viewH, time) {
  if (!player) return;
  const speed = Math.abs(player.speed);
  const norm = clamp((speed - 260) / 320, 0, 1);
  if (norm <= 0.02 && !player.boosting) return;

  ctx.save();
  // Edge streaks: lines near the frame border, longer and brighter with speed.
  const count = Math.floor(6 + norm * 14);
  ctx.strokeStyle = '#cfe8ff';
  ctx.lineWidth = 2;
  for (let i = 0; i < count; i++) {
    const seed = (i * 97.13 + Math.floor(time * 24) * 13.7) % 1000;
    const side = Math.floor(seed / 250) % 4; // 0 top, 1 right, 2 bottom, 3 left
    const t = (seed % 250) / 250;
    const len = 26 + norm * 90 + (seed % 40);
    const alpha = 0.08 + norm * 0.3;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    if (side === 0) { const x = t * viewW; ctx.moveTo(x, 0); ctx.lineTo(x, len); }
    else if (side === 1) { const y = t * viewH; ctx.moveTo(viewW, y); ctx.lineTo(viewW - len, y); }
    else if (side === 2) { const x = t * viewW; ctx.moveTo(x, viewH); ctx.lineTo(x, viewH - len); }
    else { const y = t * viewH; ctx.moveTo(0, y); ctx.lineTo(len, y); }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Boost vignette: warm edges while the boost burns.
  if (player.boosting) {
    const pulse = 0.10 + 0.06 * Math.sin(time * 22);
    const g = ctx.createRadialGradient(
      viewW / 2, viewH / 2, viewH * 0.42,
      viewW / 2, viewH / 2, viewH * 0.85,
    );
    g.addColorStop(0, 'rgba(255,122,42,0)');
    g.addColorStop(1, `rgba(255,122,42,${pulse.toFixed(3)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, viewW, viewH);
  }
  ctx.restore();
}
