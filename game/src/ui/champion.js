// NEON APEX DRIFT v4 — ui/champion.js
// The championship finale: the trophy, the final standings with points
// and round wins, the champion's name in lights, and confetti falling
// behind it all. The vault records the championship win here.

import { drawButton } from './buttons.js';
import { sfxClick } from '../audio/sfx.js';

export function drawChampion(ctx, G) {
  const { viewW, viewH } = G;
  const input = G.input;
  const champ = G.champ;
  if (!champ) {
    G.screen = 'title';
    return;
  }
  const order = [...champ.points].sort((a, b) => b.pts - a.pts || a.wins - b.wins);
  const champion = order[0];
  const playerWon = champion.isPlayer;

  ctx.save();
  ctx.fillStyle = '#050814';
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = 'bold 54px monospace';
  ctx.fillStyle = '#ffd319';
  ctx.fillText('🏆', viewW / 2, 74);
  ctx.font = 'bold 34px monospace';
  ctx.fillStyle = playerWon ? '#ffd319' : '#ffffff';
  ctx.fillText(
    playerWon ? 'YOU ARE THE CHAMPION!' : `${champion.name} WINS THE CHAMPIONSHIP`,
    viewW / 2, 128,
  );
  ctx.font = '15px monospace';
  ctx.fillStyle = '#c8d4e8';
  ctx.fillText(
    playerWon
      ? 'Three rounds, one trophy. The Apex crown is yours — defend it next season.'
      : `You finished P${order.findIndex((r) => r.isPlayer) + 1}. The crown goes to ${champion.name} — take it back next season.`,
    viewW / 2, 158,
  );

  // Final standings.
  const tw = 520;
  const tx = viewW / 2 - tw / 2;
  const ty = 190;
  const rowH = 32;
  ctx.textAlign = 'left';
  ctx.font = 'bold 14px monospace';
  ctx.fillStyle = '#9fb4d8';
  ctx.fillText('POS', tx + 10, ty);
  ctx.fillText('DRIVER', tx + 66, ty);
  ctx.textAlign = 'right';
  ctx.fillText('WINS', tx + tw - 90, ty);
  ctx.fillText('POINTS', tx + tw - 10, ty);
  order.forEach((row, i) => {
    const y = ty + 24 + i * rowH;
    if (row.isPlayer) {
      ctx.fillStyle = 'rgba(255, 211, 25, 0.12)';
      ctx.fillRect(tx, y - 14, tw, rowH);
    }
    ctx.textAlign = 'left';
    ctx.font = 'bold 16px monospace';
    ctx.fillStyle = i === 0 ? '#ffd319' : '#ffffff';
    ctx.fillText(`${i + 1}`, tx + 10, y);
    ctx.fillStyle = row.color;
    ctx.fillRect(tx + 52, y - 6, 10, 12);
    ctx.fillStyle = row.isPlayer ? '#ffffff' : '#c8d4e8';
    ctx.fillText(row.isPlayer ? `${row.name} (YOU)` : row.name, tx + 70, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#c8d4e8';
    ctx.fillText(`${row.wins}`, tx + tw - 90, y);
    ctx.font = 'bold 16px monospace';
    ctx.fillStyle = '#ffd319';
    ctx.fillText(`${row.pts}`, tx + tw - 10, y);
  });

  const bw = 280;
  const bh = 48;
  const btnY = viewH - 70;
  if (drawButton(ctx, input, { x: viewW / 2 - bw - 12, y: btnY, w: bw, h: bh }, 'NEW CHAMPIONSHIP', { accent: '#ffd319' }) === 'clicked') {
    sfxClick();
    G.setupMode = 'champ';
    G.setup = { trackIdx: 0, laps: 3, picked: [], difficulty: 'pro' };
    G.screen = 'setup';
  }
  if (drawButton(ctx, input, { x: viewW / 2 + 12, y: btnY, w: bw, h: bh }, 'BACK TO TITLE', { accent: '#22e6ff' }) === 'clicked') {
    sfxClick();
    G.quitToTitle();
  }
  if (input.wasPressed('confirm')) G.quitToTitle();
  ctx.restore();
}
