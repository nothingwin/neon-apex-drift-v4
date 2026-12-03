// NEON APEX DRIFT v4 — render/callouts.js
// Big centre-screen event text ("OVERTAKE!", "DRIFT x4", "GO!", "FINAL
// LAP"), toasts for feats and pickups, and full-screen flashes. Callouts
// pop in with an ease-out-back scale and fade out; only the newest two
// are drawn so they never stack into a wall of text.

import { easeOutBack, clamp } from '../util.js';
import { fxAlpha } from '../fx.js';

export function drawCallouts(ctx, callouts, viewW, viewH) {
  const shown = callouts.slice(-2);
  shown.forEach((c, i) => {
    const p = clamp(c.t / 0.18, 0, 1);
    const scale = easeOutBack(p);
    const alpha = c.t > c.life - 0.4 ? Math.max(0, (c.life - c.t) / 0.4) : 1;
    const y = viewH * 0.3 + i * 64;
    ctx.save();
    ctx.translate(viewW / 2, y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 44px monospace';
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(0,0,0,0.85)';
    ctx.strokeText(c.text, 0, 0);
    ctx.fillStyle = c.color;
    ctx.fillText(c.text, 0, 0);
    if (c.sub) {
      ctx.font = 'bold 18px monospace';
      ctx.lineWidth = 5;
      ctx.strokeText(c.sub, 0, 34);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(c.sub, 0, 34);
    }
    ctx.restore();
  });
}

export function drawToasts(ctx, toasts, viewW, viewH) {
  // Bottom-centre, above the boost meter / speed readout, so toasts never
  // collide with the HUD corners.
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  toasts.forEach((t, i) => {
    const alpha = fxAlpha(t);
    const y = viewH - 96 - (toasts.length - 1 - i) * 26;
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 15px monospace';
    ctx.fillStyle = '#ffd319';
    ctx.fillText('★ ' + t.text, viewW / 2, y);
  });
  ctx.restore();
}

export function drawFlashes(ctx, flashes, viewW, viewH) {
  for (const f of flashes) {
    ctx.save();
    ctx.globalAlpha = fxAlpha(f) * 0.35;
    ctx.fillStyle = f.color;
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.restore();
  }
}

// Countdown lights: three red lamps that go out one by one, then GO.
export function drawCountdown(ctx, race, viewW, viewH) {
  if (race.state !== 'countdown') return;
  const n = Math.ceil(race.countT);
  ctx.save();
  ctx.translate(viewW / 2, viewH * 0.32);
  for (let i = 0; i < 3; i++) {
    const lit = n <= 3 - i;
    ctx.beginPath();
    ctx.arc((i - 1) * 64, 0, 22, 0, Math.PI * 2);
    ctx.fillStyle = lit ? '#ff2a3c' : '#2a1020';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = lit ? '#ff8090' : '#3a2030';
    ctx.stroke();
    if (lit) {
      ctx.fillStyle = 'rgba(255,42,60,0.25)';
      ctx.beginPath();
      ctx.arc((i - 1) * 64, 0, 34, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('GET READY', 0, 52);
  ctx.restore();
}
