// NEON APEX DRIFT v4 — ui/timetrial.js
// The Time Trial screen, in two states. Before a run it is a circuit
// picker: eight cards in a 4x2 grid, each showing the ghost best lap (or
// "NO GHOST YET"), the par time and the 3-lap total best. After a run it
// is the recap: every lap with its delta to the ghost, the sector splits,
// the best lap, the total, and whether the session went gold (a lap under
// par) or perfect (all three laps under par). Retry re-runs the same
// circuit immediately — the ghost updates the moment a lap improves.

import { CIRCUITS } from '../content/circuits.js';
import { tipForCircuit } from '../content/tips.js';
import { weatherById } from '../content/weather.js';
import { drawButton } from './buttons.js';
import { sfxClick, sfxDenied } from '../audio/sfx.js';
import { formatTime } from '../util.js';
import { formatDelta } from '../sim/timetrial.js';

function drawLapTable(ctx, summary, x, y, w) {
  ctx.textAlign = 'left';
  ctx.font = 'bold 16px monospace';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('LAP RECAP', x, y);
  let ly = y + 26;
  ctx.font = '15px monospace';
  for (const v of summary.verdicts) {
    const d = v.delta == null ? '—.———' : formatDelta(v.delta);
    ctx.fillStyle = '#c8d4e8';
    ctx.fillText(`LAP ${v.lap}`, x, ly);
    ctx.fillText(formatTime(v.time), x + 90, ly);
    ctx.fillStyle = v.delta == null ? '#9fb4d8' : v.ahead ? '#7CFF6B' : '#ff2a6d';
    ctx.fillText(d, x + 220, ly);
    ctx.fillStyle = '#9fb4d8';
    ctx.fillText(v.delta == null ? 'FIRST RUN' : v.ahead ? 'AHEAD OF GHOST' : 'BEHIND GHOST', x + 330, ly);
    ly += 24;
  }
  // Sector splits: where each lap was won or lost, in one compact block.
  if (summary.sectors.length > 0) {
    ly += 8;
    ctx.font = 'bold 16px monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('SECTOR SPLITS', x, ly);
    ly += 26;
    ctx.font = '14px monospace';
    for (const s of summary.sectors) {
      ctx.fillStyle = '#9fb4d8';
      ctx.fillText(`LAP ${s.lap} · ${Math.round(s.at * 100)}%`, x, ly);
      ctx.fillStyle = s.ahead ? '#7CFF6B' : '#ff2a6d';
      ctx.fillText(formatDelta(s.delta), x + 220, ly);
      ly += 22;
    }
  }
  return ly;
}

export function drawTimeTrial(ctx, G) {
  const { viewW, viewH } = G;
  const input = G.input;
  const summary = G.ttSummary || null;

  ctx.save();
  ctx.fillStyle = '#050814';
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // --- recap state: a session just finished -------------------------------
  if (summary) {
    ctx.font = 'bold 30px monospace';
    ctx.fillStyle = '#22e6ff';
    ctx.fillText(`TIME TRIAL — ${summary.circuitName}`, viewW / 2, 44);
    ctx.font = '14px monospace';
    ctx.fillStyle = '#9fb4d8';
    ctx.fillText(
      summary.ghost != null
        ? `Ghost best ${formatTime(summary.ghost)} (${summary.ghostSource}) · Par ${formatTime(summary.par)}`
        : `No ghost yet — this session sets the pace · Par ${formatTime(summary.par)}`,
      viewW / 2, 72,
    );

    // Headline numbers: best lap, total, gap to ghost.
    const hx = viewW / 2 - 330;
    ctx.textAlign = 'left';
    ctx.font = 'bold 20px monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`BEST LAP  ${formatTime(summary.best)}`, hx, 116);
    ctx.fillText(`3-LAP TOTAL  ${formatTime(summary.total)}`, hx, 146);
    if (summary.gapToGhost != null) {
      ctx.fillStyle = summary.gapToGhost <= 0 ? '#7CFF6B' : '#ff2a6d';
      ctx.fillText(`VS GHOST  ${formatDelta(summary.gapToGhost)}`, hx, 176);
    }
    // Gold / perfect banners — the reason to run the session again.
    ctx.textAlign = 'center';
    if (summary.perfect) {
      ctx.font = 'bold 24px monospace';
      ctx.fillStyle = '#ffd319';
      ctx.fillText('★ PERFECT SESSION — ALL 3 LAPS UNDER PAR ★', viewW / 2, 214);
    } else if (summary.gold) {
      ctx.font = 'bold 24px monospace';
      ctx.fillStyle = '#7CFF6B';
      ctx.fillText('★ GOLD — A LAP UNDER PAR ★', viewW / 2, 214);
    }

    drawLapTable(ctx, summary, hx, 250, 660);

    const by = viewH - 76;
    if (drawButton(ctx, input, { x: viewW / 2 - 360, y: by, w: 220, h: 46 }, 'RETRY CIRCUIT', { accent: '#22e6ff' }) === 'clicked') {
      sfxClick();
      G.ttSummary = null;
      G.startTimeTrial();
    }
    if (drawButton(ctx, input, { x: viewW / 2 - 110, y: by, w: 220, h: 46 }, 'CHANGE CIRCUIT', { accent: '#ffd319' }) === 'clicked') {
      sfxClick();
      G.ttSummary = null;
      G.ttTrackIdx = G.ttTrackIdx ?? 0;
    }
    if (drawButton(ctx, input, { x: viewW / 2 + 140, y: by, w: 220, h: 46 }, 'BACK TO TITLE', {}) === 'clicked') {
      sfxClick();
      G.ttSummary = null;
      G.screen = 'title';
    }
    if (input.wasPressed('back')) {
      G.ttSummary = null;
      G.screen = 'title';
    }
    ctx.restore();
    return;
  }

  // --- picker state: choose a circuit for the solo run ---------------------
  ctx.font = 'bold 30px monospace';
  ctx.fillStyle = '#22e6ff';
  ctx.fillText('TIME TRIAL — SOLO VS THE GHOST', viewW / 2, 44);
  ctx.font = '14px monospace';
  ctx.fillStyle = '#9fb4d8';
  ctx.fillText('3 laps, no rivals. Beat your best lap — the ghost is your own pace.', viewW / 2, 72);

  if (G.ttTrackIdx == null) G.ttTrackIdx = 0;
  const cw = 220;
  const ch = 132;
  const gap = 16;
  const x0 = (viewW - (cw * 4 + gap * 3)) / 2;
  const y0 = 96;
  CIRCUITS.forEach((c, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = x0 + col * (cw + gap);
    const y = y0 + row * (ch + gap);
    const selected = G.ttTrackIdx === i;
    const hover = input.inRect({ x, y, w: cw, h: ch });
    ctx.fillStyle = selected ? 'rgba(34, 230, 255, 0.14)' : hover ? 'rgba(34, 230, 255, 0.07)' : 'rgba(10, 14, 32, 0.95)';
    ctx.fillRect(x, y, cw, ch);
    ctx.strokeStyle = selected ? '#22e6ff' : '#223055';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.strokeRect(x, y, cw, ch);
    const g = ctx.createLinearGradient(x, y, x, y + 40);
    g.addColorStop(0, c.sky.mid);
    g.addColorStop(1, c.sky.horizon);
    ctx.fillStyle = g;
    ctx.fillRect(x + 1, y + 1, cw - 2, 39);
    ctx.textAlign = 'left';
    ctx.font = 'bold 15px monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(c.name, x + 12, y + 56);
    ctx.font = '12px monospace';
    ctx.fillStyle = '#c8d4e8';
    ctx.fillText(c.tagline, x + 12, y + 76);
    const w = weatherById(c.weather);
    ctx.fillStyle = c.sky.glow;
    ctx.fillText(`${w.icon} ${w.label} · PAR ${formatTime(c.par)}`, x + 12, y + 96);
    const ghost = G.vault.ttBest[c.id];
    ctx.fillStyle = ghost ? '#7CFF6B' : '#9fb4d8';
    ctx.fillText(ghost ? `GHOST ${formatTime(ghost)}` : 'GHOST — NO LAP YET', x + 12, y + 116);
    if (input.consumeClick({ x, y, w: cw, h: ch })) {
      sfxClick();
      G.ttTrackIdx = i;
    }
  });

  const by = y0 + ch * 2 + gap + 22;
  const track = CIRCUITS[G.ttTrackIdx];
  ctx.textAlign = 'center';
  ctx.font = '15px monospace';
  ctx.fillStyle = '#c8d4e8';
  ctx.fillText(
    `${track.name} — ${track.desc}`,
    viewW / 2, by + 16,
  );
  const startBtn = { x: viewW / 2 - 170, y: by + 42, w: 340, h: 46 };
  if (drawButton(ctx, input, startBtn, 'START TIME TRIAL', { accent: '#ffd319' }) === 'clicked') {
    sfxClick();
    G.startTimeTrial();
  }
  const backBtn = { x: viewW - 150, y: by + 42, w: 110, h: 36 };
  if (drawButton(ctx, input, backBtn, 'BACK', { fontSize: 15 }) === 'clicked') {
    sfxClick();
    G.screen = 'title';
  }
  // The circuit's own tip, under the buttons — one line of advice that
  // fits the place about to be driven.
  ctx.textAlign = 'center';
  ctx.font = '13px monospace';
  ctx.fillStyle = '#ffd319';
  ctx.fillText(`TIP — ${tipForCircuit(track.id)}`, viewW / 2, by + 42 + 62);
  if (input.wasPressed('back')) G.screen = 'title';
  if (input.wasPressed('confirm')) G.startTimeTrial();
  ctx.restore();
}
