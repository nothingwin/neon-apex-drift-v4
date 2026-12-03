// NEON APEX DRIFT v4 — ui/results.js
// The results screen: the full-field table (position, driver, best lap,
// gap), the player's score breakdown (race score + bonuses), newly
// unlocked feats, and the next step — next championship round, race
// again, or back to the title. The final lap time and the win margin are
// the numbers that make the finish mean something.

import { drawButton, drawPanel } from './buttons.js';
import { sfxClick } from '../audio/sfx.js';
import { formatTime, formatGap, ordinal } from '../util.js';

export function drawResults(ctx, G) {
  const { viewW, viewH } = G;
  const input = G.input;
  const result = G.lastResult;
  if (!result) {
    G.screen = 'title';
    return;
  }
  const champ = G.champ;
  const isChamp = !!champ;

  ctx.save();
  ctx.fillStyle = '#050814';
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const won = result.position === 1;
  ctx.font = 'bold 40px monospace';
  ctx.fillStyle = won ? '#ffd319' : result.position <= 3 ? '#7CFF6B' : '#ffffff';
  ctx.fillText(
    won ? '🏆 YOU WIN!' : `${ordinal(result.position).toUpperCase()} PLACE — ${result.circuitName}`,
    viewW / 2, 52,
  );
  ctx.font = '15px monospace';
  ctx.fillStyle = '#c8d4e8';
  ctx.fillText(
    `Race time ${formatTime(result.raceTime)} · Best lap ${formatTime(result.bestLap)}${result.winMargin != null ? ` · Won by ${result.winMargin.toFixed(2)}s` : ''} · ${result.points} championship points`,
    viewW / 2, 84,
  );

  // Standings table.
  const tw = 560;
  const tx = viewW / 2 - tw / 2;
  const ty = 108;
  const rowH = 30;
  drawPanel(ctx, tx, ty, tw, 44 + result.standings.length * rowH, null, '#223055');
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px monospace';
  ctx.fillStyle = '#9fb4d8';
  ctx.fillText('POS', tx + 14, ty + 22);
  ctx.fillText('DRIVER', tx + 70, ty + 22);
  ctx.textAlign = 'right';
  ctx.fillText('BEST LAP', tx + tw - 130, ty + 22);
  ctx.fillText('GAP', tx + tw - 16, ty + 22);
  result.standings.forEach((row, i) => {
    const y = ty + 44 + i * rowH + rowH / 2;
    if (row.isPlayer) {
      ctx.fillStyle = 'rgba(34, 230, 255, 0.14)';
      ctx.fillRect(tx + 4, y - rowH / 2, tw - 8, rowH);
    }
    ctx.textAlign = 'left';
    ctx.font = 'bold 15px monospace';
    ctx.fillStyle = row.position === 1 ? '#ffd319' : '#ffffff';
    ctx.fillText(`P${row.position}`, tx + 14, y);
    ctx.fillStyle = row.color;
    ctx.fillRect(tx + 56, y - 6, 10, 12);
    ctx.fillStyle = row.isPlayer ? '#ffffff' : '#c8d4e8';
    ctx.fillText(row.isPlayer ? `${row.name} (YOU)` : row.name, tx + 74, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#c8d4e8';
    ctx.fillText(formatTime(row.bestLap), tx + tw - 130, y);
    ctx.fillText(row.position === 1 ? '—' : formatGap(row.gap), tx + tw - 16, y);
  });

  // Score breakdown.
  const by = ty + 44 + result.standings.length * rowH + 18;
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px monospace';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('SCORE', tx, by);
  let sy = by + 22;
  ctx.font = '14px monospace';
  ctx.fillStyle = '#c8d4e8';
  ctx.fillText(`RACE SCORE (overtakes, drift, laps)`, tx, sy);
  ctx.textAlign = 'right';
  ctx.fillText(`${(result.score - result.bonuses.reduce((s, b) => s + b.pts, 0)).toLocaleString('en-US')}`, tx + tw, sy);
  for (const b of result.bonuses) {
    sy += 20;
    ctx.textAlign = 'left';
    ctx.fillText(b.label, tx, sy);
    ctx.textAlign = 'right';
    ctx.fillText(`+${b.pts}`, tx + tw, sy);
  }
  sy += 24;
  ctx.textAlign = 'left';
  ctx.font = 'bold 16px monospace';
  ctx.fillStyle = '#ffd319';
  ctx.fillText('TOTAL', tx, sy);
  ctx.textAlign = 'right';
  ctx.fillText(`${result.score.toLocaleString('en-US')} PTS`, tx + tw, sy);

  // New feats.
  if (G.newFeats && G.newFeats.length > 0) {
    sy += 24;
    ctx.textAlign = 'left';
    ctx.font = 'bold 14px monospace';
    ctx.fillStyle = '#ffd319';
    ctx.fillText('★ FEATS UNLOCKED: ' + G.newFeats.map((f) => f.name).join(' · '), tx, sy);
  }
  // v4: rivalry + weather-shift lines — the story of this race.
  sy += 22;
  ctx.textAlign = 'left';
  ctx.font = '13px monospace';
  ctx.fillStyle = '#c8d4e8';
  const bits = [];
  if (result.rivalShort) {
    bits.push(result.beatRival
      ? `RIVAL ${result.rivalShort} BEATEN (P${result.rivalPosition})${G.vault.rivalBeats > 0 ? ` · ${G.vault.rivalBeats} RIVAL ROUND(S) WON` : ''}`
      : `RIVAL ${result.rivalShort} AHEAD (P${result.rivalPosition})`);
  }
  if (result.shifted) bits.push('WEATHER SHIFTED MID-RACE');
  if (result.difficulty && result.difficulty !== 'pro') bits.push(`${result.difficulty.toUpperCase()} DIFFICULTY`);
  if (bits.length > 0) ctx.fillText(bits.join(' · '), tx, sy);

  // Buttons.
  const bw = 240;
  const bh = 46;
  const btnY = viewH - 66;
  if (isChamp && champ.roundIdx < 3) {
    const garageBtn = { x: viewW / 2 - bw - 12, y: btnY, w: bw, h: bh };
    if (drawButton(ctx, input, garageBtn, 'GARAGE — NEXT ROUND', { accent: '#ffd319' }) === 'clicked') {
      sfxClick();
      G.screen = 'garage';
    }
  } else if (isChamp) {
    const champBtn = { x: viewW / 2 - bw - 12, y: btnY, w: bw, h: bh };
    if (drawButton(ctx, input, champBtn, 'CHAMPIONSHIP STANDINGS', { accent: '#ffd319' }) === 'clicked') {
      sfxClick();
      G.screen = 'champion';
    }
  }
  const againBtn = { x: isChamp ? viewW / 2 + 12 : viewW / 2 - bw / 2, y: btnY, w: bw, h: bh };
  if (drawButton(ctx, input, againBtn, 'RACE AGAIN', { accent: '#22e6ff' }) === 'clicked') {
    sfxClick();
    G.restartRace();
  }
  if (input.wasPressed('confirm')) {
    if (isChamp) G.screen = champ.roundIdx < 3 ? 'garage' : 'champion';
    else G.restartRace();
  }
  if (input.wasPressed('back')) G.screen = 'title';
  ctx.restore();
}
