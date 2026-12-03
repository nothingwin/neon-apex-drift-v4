// NEON APEX DRIFT v4 — ui/drivers.js
// The Driver Roster screen: all 12 drivers on one grid, each card showing
// the livery swatch, team, style and three stat bars (top speed, accel,
// grip) scaled against the roster's own range so the bars compare fairly.
// Clicking a rival sets them as the season rival — the driver the next
// championship measures the player against and the rival-down feat tracks.
// The player's own card (VEX-9) is marked YOUR CAR and cannot be picked
// as a rival. The roster is pure content: rosterSummary() and
// statLeaders() from content/drivers.js, so the screen never hardcodes a
// name or a number.

import { rosterSummary, statLeaders } from '../content/drivers.js';
import { drawButton } from './buttons.js';
import { sfxClick, sfxBuy } from '../audio/sfx.js';
import { saveVault } from '../storage.js';

function statBar(ctx, x, y, w, label, value, min, max, color) {
  ctx.font = '11px monospace';
  ctx.fillStyle = '#9fb4d8';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y);
  const frac = Math.max(0, Math.min(1, (value - min) / (max - min || 1)));
  ctx.fillStyle = '#14203a';
  ctx.fillRect(x + 44, y - 5, w - 44, 8);
  ctx.fillStyle = color;
  ctx.fillRect(x + 44, y - 5, (w - 44) * frac, 8);
  ctx.fillStyle = '#c8d4e8';
  ctx.textAlign = 'right';
  ctx.fillText(String(value), x + w, y);
  ctx.textAlign = 'left';
}

export function drawDrivers(ctx, G) {
  const { viewW, viewH } = G;
  const input = G.input;
  const roster = rosterSummary();
  const leaders = statLeaders();
  const rival = G.vault.rival || 'dante';

  ctx.save();
  ctx.fillStyle = '#050814';
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = 'bold 30px monospace';
  ctx.fillStyle = '#22e6ff';
  ctx.fillText('DRIVER ROSTER — 12 DRIVERS', viewW / 2, 44);
  ctx.font = '14px monospace';
  ctx.fillStyle = '#9fb4d8';
  const rivalName = (roster.find((d) => d.id === rival) || {}).name || '—';
  ctx.fillText(
    `Click a rival to make them your SEASON RIVAL — current: ${rivalName} · 7 rivals rotate onto each 8-car grid`,
    viewW / 2, 72,
  );
  ctx.font = '12px monospace';
  ctx.fillStyle = '#5a6a8a';
  ctx.fillText(
    `Fastest: ${leaders.top.name} ${leaders.top.top} · Quickest launch: ${leaders.accel.name} ${leaders.accel.accel} · Stickiest: ${leaders.grip.name} ${leaders.grip.grip}`,
    viewW / 2, 94,
  );

  // Stat ranges across the roster, so every bar is on the same scale.
  const topMin = Math.min(...roster.map((d) => d.top));
  const topMax = Math.max(...roster.map((d) => d.top));
  const accMin = Math.min(...roster.map((d) => d.accel));
  const accMax = Math.max(...roster.map((d) => d.accel));
  const gripMin = Math.min(...roster.map((d) => d.grip));
  const gripMax = Math.max(...roster.map((d) => d.grip));

  const cw = 220;
  const ch = 132;
  const gap = 16;
  const x0 = (viewW - (cw * 4 + gap * 3)) / 2;
  const y0 = 112;
  roster.forEach((d, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = x0 + col * (cw + gap);
    const y = y0 + row * (ch + gap);
    const isRival = d.id === rival;
    const isPlayer = !d.ai;
    const hover = input.inRect({ x, y, w: cw, h: ch });
    ctx.fillStyle = isRival
      ? 'rgba(255, 211, 25, 0.12)'
      : isPlayer
        ? 'rgba(34, 230, 255, 0.12)'
        : hover
          ? 'rgba(34, 230, 255, 0.07)'
          : 'rgba(10, 14, 32, 0.95)';
    ctx.fillRect(x, y, cw, ch);
    ctx.strokeStyle = isRival ? '#ffd319' : isPlayer ? '#22e6ff' : '#223055';
    ctx.lineWidth = isRival || isPlayer ? 3 : 1;
    ctx.strokeRect(x, y, cw, ch);

    // Livery swatch: body colour block with the accent stripe.
    ctx.fillStyle = d.color;
    ctx.fillRect(x + 1, y + 1, cw - 2, 26);
    ctx.fillStyle = d.accent;
    ctx.fillRect(x + 1, y + 14, cw - 2, 4);
    ctx.font = 'bold 15px monospace';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.fillText(d.short, x + 12, y + 44);
    ctx.font = '12px monospace';
    ctx.fillStyle = '#c8d4e8';
    ctx.fillText(d.team, x + 12, y + 62);
    ctx.fillStyle = d.color;
    ctx.fillText(d.style.toUpperCase(), x + 12, y + 78);

    // Stat bars.
    statBar(ctx, x + 12, y + 96, cw - 24, 'TOP', d.top, topMin, topMax, '#ff2a6d');
    statBar(ctx, x + 12, y + 110, cw - 24, 'ACC', d.accel, accMin, accMax, '#ffd319');
    statBar(ctx, x + 12, y + 124, cw - 24, 'GRP', d.grip, gripMin, gripMax, '#7CFF6B');

    // Tag: rival crown, player mark, or nothing.
    ctx.textAlign = 'right';
    ctx.font = 'bold 12px monospace';
    if (isRival) {
      ctx.fillStyle = '#ffd319';
      ctx.fillText('★ RIVAL', x + cw - 12, y + 44);
    } else if (isPlayer) {
      ctx.fillStyle = '#22e6ff';
      ctx.fillText('YOUR CAR', x + cw - 12, y + 44);
    }
    ctx.textAlign = 'left';

    if (input.consumeClick({ x, y, w: cw, h: ch })) {
      if (isPlayer) {
        sfxClick();
      } else if (isRival) {
        sfxClick();
      } else {
        G.vault.rival = d.id;
        saveVault(G.vault);
        sfxBuy();
      }
    }
  });

  // The picked rival's line, in their own words from the roster data.
  const picked = roster.find((d) => d.id === rival);
  ctx.textAlign = 'center';
  ctx.font = '14px monospace';
  ctx.fillStyle = '#ffd319';
  if (picked) ctx.fillText(`SEASON RIVAL: ${picked.name} — ${picked.desc}`, viewW / 2, y0 + ch * 3 + gap * 2 + 22);

  const backBtn = { x: viewW / 2 - 110, y: viewH - 56, w: 220, h: 44 };
  if (drawButton(ctx, input, backBtn, 'BACK TO TITLE', { accent: '#22e6ff' }) === 'clicked') {
    sfxClick();
    G.screen = 'title';
  }
  if (input.wasPressed('back')) G.screen = 'title';
  ctx.restore();
}
