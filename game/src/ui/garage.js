// NEON APEX DRIFT v4 — ui/garage.js
// The garage between championship rounds: spend the drift points earned
// by drifting and winning on eight upgrade lines, three levels each. The
// vault's drift bank is the currency; buying writes straight into the
// vault (and saves), so upgrades persist across sessions.

import { UPGRADES, MAX_LEVEL, upgradeLevel, upgradeCost } from '../content/upgrades.js';
import { drawButton, drawPanel } from './buttons.js';
import { sfxClick, sfxBuy, sfxDenied } from '../audio/sfx.js';
import { saveVault } from '../storage.js';

export function drawGarage(ctx, G) {
  const { viewW, viewH } = G;
  const input = G.input;
  const champ = G.champ;
  const vault = G.vault;

  ctx.save();
  ctx.fillStyle = '#050814';
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = 'bold 30px monospace';
  ctx.fillStyle = '#ffd319';
  ctx.fillText('GARAGE — SPEND YOUR DRIFT POINTS', viewW / 2, 44);
  ctx.font = '15px monospace';
  ctx.fillStyle = '#c8d4e8';
  ctx.fillText(
    `Round ${champ.roundIdx} of 3 done · Next: ${champ.rounds[champ.roundIdx].name} · Drift bank: ${vault.driftBank} PTS`,
    viewW / 2, 74,
  );

  // Eight upgrade lines in a two-column grid: four rows of two cells, so
  // the garage still fits on one screen with the standings below it.
  const x0 = (viewW - 756) / 2;
  const y0 = 96;
  const rowH = 70;
  const colW = 370;
  const colGap = 16;
  UPGRADES.forEach((line, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = x0 + col * (colW + colGap);
    const y = y0 + row * (rowH + 10);
    const lvl = upgradeLevel(vault.upgrades, line.id);
    const cost = upgradeCost(line, lvl);
    const maxed = lvl >= MAX_LEVEL;
    const afford = cost !== null && vault.driftBank >= cost;
    drawPanel(ctx, x, y, colW, rowH, null, '#223055');
    ctx.textAlign = 'left';
    ctx.font = 'bold 16px monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(line.name, x + 14, y + 16);
    ctx.font = '12px monospace';
    ctx.fillStyle = '#9fb4d8';
    // The description wraps to two lines inside the narrower cell.
    const words = line.desc.split(' ');
    const wrapped = [];
    let cur = '';
    for (const w of words) {
      const next = cur ? `${cur} ${w}` : w;
      if (next.length <= 44) cur = next;
      else { wrapped.push(cur); cur = w; }
    }
    if (cur) wrapped.push(cur);
    ctx.fillText(wrapped[0] || '', x + 14, y + 36);
    ctx.fillText(
      wrapped.length > 2 ? `${wrapped[1].slice(0, 41)}...` : (wrapped[1] || ''),
      x + 14, y + 52,
    );
    // Level pips sit under the buy button, right side of the cell.
    for (let p = 0; p < MAX_LEVEL; p++) {
      ctx.fillStyle = p < lvl ? '#22e6ff' : '#223055';
      ctx.fillRect(x + 262 + p * 20, y + 54, 14, 12);
    }
    const btnRect = { x: x + 262, y: y + 12, w: 96, h: 38 };
    const label = maxed ? 'MAXED' : `${cost} PTS`;
    if (drawButton(ctx, input, btnRect, label, {
      accent: '#7CFF6B', disabled: maxed || !afford, fontSize: 13,
    }) === 'clicked') {
      vault.driftBank -= cost;
      vault.upgrades[line.id] = lvl + 1;
      saveVault(vault);
      sfxBuy();
    } else if (!maxed && !afford && input.consumeClick(btnRect)) {
      sfxDenied();
    }
  });

  // Championship standings so far, in two columns of four.
  const sy = y0 + 4 * (rowH + 10) + 6;
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px monospace';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('CHAMPIONSHIP STANDINGS', x0, sy + 8);
  const order = [...champ.points].sort((a, b) => b.pts - a.pts);
  order.forEach((row, i) => {
    const col = Math.floor(i / 4);
    const r = i % 4;
    const cx = x0 + col * 380;
    const cy = sy + 30 + r * 17;
    ctx.font = '13px monospace';
    ctx.fillStyle = row.isPlayer ? '#22e6ff' : '#c8d4e8';
    ctx.fillText(`${i + 1}. ${row.name}`, cx, cy);
    ctx.textAlign = 'right';
    ctx.fillText(`${row.pts} PTS`, cx + 300, cy);
    ctx.textAlign = 'left';
  });

  const nextBtn = { x: viewW / 2 - 170, y: viewH - 66, w: 340, h: 46 };
  if (drawButton(ctx, input, nextBtn, `NEXT ROUND — ${champ.rounds[champ.roundIdx].name}`, { accent: '#ffd319' }) === 'clicked') {
    sfxClick();
    G.startChampRound();
  }
  if (input.wasPressed('confirm')) G.startChampRound();
  ctx.restore();
}
