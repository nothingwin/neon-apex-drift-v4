// NEON APEX DRIFT v4 — render/background.js
// Screen-space sky: a vertical gradient from the circuit's palette, a
// horizon glow, seeded stars, and a distant city silhouette that sits
// behind the track. Drawn before the camera transform, so it never moves
// with the car — the sky is the one thing that stays still.

import { makeRng } from '../rng.js';
import { hashSeed } from '../rng.js';

let starsCache = {};

export function drawBackground(ctx, circuit, viewW, viewH, time) {
  const sky = circuit.def.sky;
  const g = ctx.createLinearGradient(0, 0, 0, viewH);
  g.addColorStop(0, sky.top);
  g.addColorStop(0.55, sky.mid);
  g.addColorStop(1, sky.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, viewW, viewH);

  // Stars (seeded per circuit, fixed on screen).
  const key = circuit.def.id;
  if (!starsCache[key]) {
    const rng = makeRng(hashSeed(key));
    starsCache[key] = Array.from({ length: 90 }, () => ({
      x: rng() * viewW, y: rng() * viewH * 0.55,
      r: 0.5 + rng() * 1.4, tw: rng() * Math.PI * 2,
    }));
  }
  ctx.save();
  for (const s of starsCache[key]) {
    const a = 0.35 + 0.4 * Math.abs(Math.sin(time * 0.7 + s.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#dfe8ff';
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.restore();

  // Horizon glow band + distant skyline silhouette.
  const glow = ctx.createRadialGradient(viewW * 0.5, viewH, 40, viewW * 0.5, viewH, viewW * 0.75);
  glow.addColorStop(0, sky.glow + '2e');
  glow.addColorStop(1, sky.glow + '00');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, viewW, viewH);

  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#04060f';
  const rng2 = makeRng(hashSeed(key + '-city'));
  let x = -20;
  while (x < viewW + 20) {
    const w = 26 + rng2() * 60;
    const h = 40 + rng2() * 130;
    ctx.fillRect(x, viewH - h, w, h);
    // A few lit windows on the skyline.
    if (rng2() < 0.7) {
      ctx.fillStyle = sky.glow;
      ctx.globalAlpha = 0.5;
      ctx.fillRect(x + w * 0.3, viewH - h + 12, 3, 4);
      ctx.fillRect(x + w * 0.6, viewH - h + 26, 3, 4);
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = '#04060f';
    }
    x += w + 4 + rng2() * 20;
  }
  ctx.restore();
}
