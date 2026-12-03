// NEON APEX DRIFT v4 — ui/howto.js
// How to play: controls, the rules that matter (drift fills boost, the
// racing line is the pickup line, checkpoints stop shortcuts), the pickup
// list and the championship format. One screen, everything a new driver
// needs, nothing more.

import { PICKUPS } from '../content/pickups.js';
import { drawButton, drawPanel } from './buttons.js';
import { sfxClick } from '../audio/sfx.js';
import { pickupColor } from '../render/cars.js';

export function drawHowto(ctx, G) {
  const { viewW, viewH } = G;
  const input = G.input;

  ctx.save();
  ctx.fillStyle = '#050814';
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  ctx.font = 'bold 30px monospace';
  ctx.fillStyle = '#22e6ff';
  ctx.textAlign = 'center';
  ctx.fillText('HOW TO PLAY', viewW / 2, 44);

  const colW = 470;
  const x1 = 40;
  const x2 = viewW - colW - 40;
  const y0 = 84;

  // Left column: controls + rules.
  drawPanel(ctx, x1, y0, colW, 280, 'CONTROLS & RULES', '#22e6ff');
  const lines = [
    ['↑ / W', 'Throttle'],
    ['↓ / S', 'Brake / reverse'],
    ['← → / A D', 'Steer — steer hard at speed to drift'],
    ['SPACE', 'Boost (hold while the meter has charge)'],
    ['R', 'Respawn on the racing line'],
    ['P / ESC', 'Pause'],
    ['M', 'Mute'],
    ['', ''],
    ['DRIFT', 'Sliding fills the boost meter and banks points'],
    ['PICKUPS', 'Sit on the racing line — grab them, rivals do too'],
    ['CHECKPOINTS', 'A lap only counts after all 3 checkpoints'],
    ['SLIPSTREAM', 'Tuck behind a rival to gain top speed'],
    ['TIME TRIAL', 'Solo 3 laps vs your ghost — gold under par'],
    ['RECORDS', 'Best laps, TT gold and history on RECORDS'],
  ];
  ctx.font = '14px monospace';
  lines.forEach(([k, v], i) => {
    const y = y0 + 56 + i * 16;
    ctx.fillStyle = '#ffd319';
    ctx.fillText(k, x1 + 16, y);
    ctx.fillStyle = '#c8d4e8';
    ctx.fillText(v, x1 + 150, y);
  });

  // Right column: pickups — fourteen now, so the rows are tighter.
  drawPanel(ctx, x2, y0, colW, 280, 'PICKUPS — 14 ON THE LINE', '#ff2a6d');
  PICKUPS.forEach((p, i) => {
    const y = y0 + 56 + i * 15;
    ctx.fillStyle = pickupColor(p.id);
    ctx.font = 'bold 14px monospace';
    ctx.fillText(p.glyph, x2 + 16, y);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(p.name, x2 + 40, y);
    ctx.fillStyle = '#9fb4d8';
    ctx.font = '13px monospace';
    ctx.fillText(p.desc, x2 + 150, y);
  });

  // Championship format strip.
  drawPanel(ctx, x1, y0 + 296, viewW - 80, 96, 'CHAMPIONSHIP FORMAT', '#ffd319');
  ctx.font = '14px monospace';
  ctx.fillStyle = '#c8d4e8';
  ctx.fillText('Pick 3 circuits in order. Points per round: 25-18-15-12-10-8-6-4. Between rounds, spend the', x1 + 16, y0 + 332);
  ctx.fillText('drift points you earned in the GARAGE on ENGINE, TIRES, BOOST TANK, AERO, DRIFT KIT, NITRO FLOW, CARBON BRAKES', x1 + 16, y0 + 350);
  ctx.fillText('and ACTIVE SUSPENSION. Most points after 3 rounds takes the trophy. Win all 3 for the TRIPLE CROWN feat.', x1 + 16, y0 + 368);

  const backBtn = { x: viewW / 2 - 110, y: viewH - 62, w: 220, h: 44 };
  if (drawButton(ctx, input, backBtn, 'BACK', { accent: '#22e6ff' }) === 'clicked') {
    sfxClick();
    G.screen = 'title';
  }
  if (input.wasPressed('back') || input.wasPressed('confirm')) G.screen = 'title';
  ctx.restore();
}
