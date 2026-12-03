// NEON APEX DRIFT v4 — ui/garage.js
// The garage between championship rounds: spend the drift points earned
// by drifting and winning on six upgrade lines, three levels each. The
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

  const x0 = (viewW - 760) / 2;
  const y0 = 100;
  const rowH = 62;
  UPGRADES.forEach((line, i) => {
    const y = y0 + i * (rowH + 10);
    const lvl = upgradeLevel(vault.upgrades, line.id);
    const cost = upgradeCost(line, lvl);
    const maxed = lvl >= MAX_LEVEL;
    const afford = cost !== null && vault.driftBank >= cost;
    drawPanel(ctx, x0, y, 760, rowH, null, '#223055');
    ctx.textAlign = 'left';
    ctx.font = 'bold 17px monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(line.name, x0 + 16, y + 20);
    ctx.font = '13px monospace';
    ctx.fillStyle = '#9fb4d8';
    ctx.fillText(line.desc, x0 + 16, y + 42);
    // Level pips.
    for (let p = 0; p < MAX_LEVEL; p++) {
      ctx.fillStyle = p < lvl ? '#22e6ff' : '#223055';
      ctx.fillRect(x0 + 560 + p * 22, y + 24, 16, 16);
    }
    const btnRect = { x: x0 + 640, y: y + 12, w: 104, h: 38 };
    const label = maxed ? 'MAXED' : `${cost} PTS`;
    if (drawButton(ctx, input, btnRect, label, {
      accent: '#7CFF6B', disabled: maxed || !afford, fontSize: 14,
    }) === 'clicked') {
      vault.driftBank -= cost;
      vault.upgrades[line.id] = lvl + 1;
      saveVault(vault);
      sfxBuy();
    } else if (!maxed && !afford && input.consumeClick(btnRect)) {
      sfxDenied();
    }
  });

  // Championship standings so far.
  const sy = y0 + UPGRADES.length * (rowH + 10) + 8;
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px monospace';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('CHAMPIONSHIP STANDINGS', x0, sy + 8);
  const order = [...champ.points].sort((a, b) => b.pts - a.pts);
  order.forEach((row, i) => {
    ctx.font = '14px monospace';
    ctx.fillStyle = row.isPlayer ? '#22e6ff' : '#c8d4e8';
    ctx.fillText(`${i + 1}. ${row.name}`, x0, sy + 32 + i * 20);
    ctx.textAlign = 'right';
    ctx.fillText(`${row.pts} PTS`, x0 + 300, sy + 32 + i * 20);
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
