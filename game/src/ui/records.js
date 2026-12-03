// NEON APEX DRIFT v4 — ui/records.js
// The Records screen: every circuit on one table — race best lap, time
// trial best lap, 3-lap total, wins, and whether the circuit has gone
// TT-gold — plus the career totals and the season history (the last 10
// finishes, newest first). It is the only screen that reads the whole
// vault at once, so a player can see the entire career without racing.
//
// Reached from the title screen. Nothing here writes to the vault; it is
// a pure reader over storage.js (careerTotals, ttGhostFor) and the
// content tables (CIRCUITS, statLeaders).

import { CIRCUITS } from '../content/circuits.js';
import { statLeaders } from '../content/drivers.js';
import { careerTotals } from '../storage.js';
import { drawButton } from './buttons.js';
import { sfxClick } from '../audio/sfx.js';
import { formatTime } from '../util.js';

function bestCell(vault, id, key) {
  const v = vault[key] && vault[key][id];
  return v != null ? formatTime(v) : '—';
}

export function drawRecords(ctx, G) {
  const { viewW, viewH } = G;
  const input = G.input;
  const v = G.vault;
  const totals = careerTotals(v);
  const leaders = statLeaders();

  ctx.save();
  ctx.fillStyle = '#050814';
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = 'bold 30px monospace';
  ctx.fillStyle = '#22e6ff';
  ctx.fillText('RECORDS — THE CAREER SO FAR', viewW / 2, 44);

  // Career totals strip: one line, every number that matters.
  ctx.font = '15px monospace';
  ctx.fillStyle = '#c8d4e8';
  const winPct = totals.races > 0 ? `${Math.round(totals.winRate * 100)}%` : '—';
  ctx.fillText(
    `RACES ${totals.races} · WINS ${totals.wins} (${winPct}) · PODIUMS ${totals.podiums} · CHAMPIONSHIPS ${totals.championships} · FEATS ${totals.feats}/26 · TT SESSIONS ${totals.ttSessions} · TT GOLD ${totals.ttGoldCount}/8 · CIRCUITS WON ${totals.circuitsWon}/8`,
    viewW / 2, 76,
  );
  ctx.font = '13px monospace';
  ctx.fillStyle = '#9fb4d8';
  ctx.fillText(
    `Fastest car: ${leaders.top.short} · Quickest off the line: ${leaders.accel.short} · Stickiest tyres: ${leaders.grip.short} · Rival beaten ${totals.rivalBeats}x · Best drift ${totals.driftBest.toLocaleString('en-US')} PTS · Bank ${totals.driftBank} PTS`,
    viewW / 2, 100,
  );

  // Per-circuit table: 8 rows, one per circuit.
  const x0 = 52;
  const tw = viewW - 104;
  const y0 = 126;
  const rowH = 30;
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px monospace';
  ctx.fillStyle = '#5a6a8a';
  const cols = [
    { label: 'CIRCUIT', x: x0 },
    { label: 'RACE BEST', x: x0 + 250 },
    { label: 'TT BEST', x: x0 + 380 },
    { label: 'TT 3-LAP', x: x0 + 500 },
    { label: 'WINS', x: x0 + 630 },
    { label: 'TT GOLD', x: x0 + 700 },
    { label: 'PAR', x: x0 + 800 },
  ];
  for (const c of cols) ctx.fillText(c.label, c.x, y0);
  ctx.fillStyle = '#223055';
  ctx.fillRect(x0, y0 + 12, tw, 1);

  CIRCUITS.forEach((c, i) => {
    const y = y0 + 30 + i * rowH;
    if (i % 2 === 0) {
      ctx.fillStyle = 'rgba(10, 14, 32, 0.6)';
      ctx.fillRect(x0 - 8, y - 14, tw + 16, rowH);
    }
    ctx.font = 'bold 14px monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(c.name, cols[0].x, y);
    ctx.font = '14px monospace';
    ctx.fillStyle = '#c8d4e8';
    ctx.fillText(bestCell(v, c.id, 'bestLap'), cols[1].x, y);
    ctx.fillStyle = v.ttBest && v.ttBest[c.id] ? '#7CFF6B' : '#9fb4d8';
    ctx.fillText(bestCell(v, c.id, 'ttBest'), cols[2].x, y);
    ctx.fillStyle = '#c8d4e8';
    ctx.fillText(bestCell(v, c.id, 'ttTotal'), cols[3].x, y);
    ctx.fillText(String((v.circuitWins && v.circuitWins[c.id]) || 0), cols[4].x, y);
    const gold = v.ttGold && v.ttGold[c.id];
    ctx.fillStyle = gold ? '#ffd319' : '#5a6a8a';
    ctx.fillText(gold ? '★ GOLD' : '—', cols[5].x, y);
    ctx.fillStyle = '#9fb4d8';
    ctx.fillText(formatTime(c.par), cols[6].x, y);
  });

  // Season history: the last 10 finishes, newest first. A TT run shows
  // its best lap; a race shows its finishing position.
  const hy = y0 + 30 + CIRCUITS.length * rowH + 18;
  ctx.font = 'bold 16px monospace';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('SEASON HISTORY — LAST 6 FINISHES', x0, hy);
  const history = (v.history || []).slice(0, 6);
  ctx.font = '13px monospace';
  if (history.length === 0) {
    ctx.fillStyle = '#5a6a8a';
    ctx.fillText('No finishes yet — race, or run a time trial, and the history starts here.', x0, hy + 24);
  } else {
    history.forEach((h, i) => {
      const y = hy + 24 + i * 19;
      const circuit = CIRCUITS.find((c) => c.id === h.circuitId);
      const name = circuit ? circuit.name : h.circuitId;
      const when = h.when ? new Date(h.when) : null;
      const date = when ? `${when.getDate()}/${when.getMonth() + 1}` : '';
      ctx.fillStyle = i % 2 === 0 ? '#c8d4e8' : '#9fb4d8';
      ctx.fillText(
        `${date}  ${name}  ${h.tt ? 'TIME TRIAL' : `P${h.position}`}  BEST ${formatTime(h.bestLap)}${h.raceTime != null ? `  TOTAL ${formatTime(h.raceTime)}` : ''}`,
        x0, y,
      );
    });
  }

  // Back.
  const backBtn = { x: viewW / 2 - 110, y: viewH - 62, w: 220, h: 44 };
  if (drawButton(ctx, input, backBtn, 'BACK TO TITLE', { accent: '#22e6ff' }) === 'clicked') {
    sfxClick();
    G.screen = 'title';
  }
  if (input.wasPressed('back')) G.screen = 'title';
  ctx.restore();
}
