// NEON APEX DRIFT v4 — ui/setup.js
// Circuit select: six cards in a 3x2 grid, each with name, tagline,
// weather, grip and the player's best lap. Quick race picks one; the
// championship picks three in order (click order = race order). Laps
// toggle 3/5, then START.

import { CIRCUITS } from '../content/circuits.js';
import { DIFFICULTY, DIFFICULTY_ORDER } from '../content/difficulty.js';
import { weatherById } from '../content/weather.js';
import { drawButton, drawPanel } from './buttons.js';
import { sfxClick, sfxDenied } from '../audio/sfx.js';
import { formatTime } from '../util.js';

export function drawSetup(ctx, G) {
  const { viewW, viewH } = G;
  const input = G.input;
  const isChamp = G.setupMode === 'champ';
  const setup = G.setup;
  if (!setup.difficulty) setup.difficulty = 'pro'; // older saves reset the object

  ctx.save();
  ctx.fillStyle = '#050814';
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = 'bold 30px monospace';
  ctx.fillStyle = '#22e6ff';
  ctx.fillText(isChamp ? 'CHAMPIONSHIP — PICK 3 CIRCUITS IN ORDER' : 'QUICK RACE — PICK A CIRCUIT', viewW / 2, 44);
  ctx.font = '14px monospace';
  ctx.fillStyle = '#9fb4d8';
  ctx.fillText(
    isChamp
      ? `Picked: ${setup.picked.length}/3 — click cards in race order, then START CHAMPIONSHIP`
      : 'You start P8 on the grid. Fight forward. Drift to refill boost.',
    viewW / 2, 72,
  );

  // Circuit cards: eight circuits in a 4x2 grid (the two new circuits
  // joined the roster, so the old 3x2 grid would run off the screen).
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
    const pickedIdx = setup.picked.indexOf(i);
    const selected = isChamp ? pickedIdx >= 0 : setup.trackIdx === i;
    const hover = input.inRect({ x, y, w: cw, h: ch });
    ctx.fillStyle = selected ? 'rgba(34, 230, 255, 0.14)' : hover ? 'rgba(34, 230, 255, 0.07)' : 'rgba(10, 14, 32, 0.95)';
    ctx.fillRect(x, y, cw, ch);
    ctx.strokeStyle = selected ? '#22e6ff' : '#223055';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.strokeRect(x, y, cw, ch);
    // Sky strip.
    const g = ctx.createLinearGradient(x, y, x, y + 44);
    g.addColorStop(0, c.sky.mid);
    g.addColorStop(1, c.sky.horizon);
    ctx.fillStyle = g;
    ctx.fillRect(x + 1, y + 1, cw - 2, 43);
    ctx.textAlign = 'left';
    ctx.font = 'bold 16px monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(c.name, x + 14, y + 60);
    ctx.font = '12px monospace';
    ctx.fillStyle = '#c8d4e8';
    ctx.fillText(c.tagline.slice(0, 26), x + 14, y + 80);
    const w = weatherById(c.weather);
    ctx.fillStyle = c.sky.glow;
    ctx.fillText(`${w.icon} ${w.label} · GRIP ${Math.round(c.grip * 100)}%`, x + 14, y + 100);
    const best = G.vault.bestLap[c.id];
    ctx.fillStyle = '#9fb4d8';
    ctx.fillText(best ? `BEST LAP ${formatTime(best)}` : 'BEST LAP —', x + 14, y + 118);
    if (isChamp && pickedIdx >= 0) {
      ctx.fillStyle = '#ffd319';
      ctx.font = 'bold 22px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`ROUND ${pickedIdx + 1}`, x + cw - 14, y + 30);
    }
    if (input.consumeClick({ x, y, w: cw, h: ch })) {
      sfxClick();
      if (isChamp) {
        if (pickedIdx >= 0) setup.picked.splice(pickedIdx, 1);
        else if (setup.picked.length < 3) setup.picked.push(i);
        else sfxDenied();
      } else {
        setup.trackIdx = i;
      }
    }
  });

  // Laps toggle + difficulty select + start.
  const by = y0 + ch * 2 + gap + 26;
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px monospace';
  ctx.fillStyle = '#c8d4e8';
  ctx.fillText('LAPS:', 120, by + 18);
  const lapsBtn = { x: 190, y: by, w: 90, h: 36 };
  if (drawButton(ctx, input, lapsBtn, `${setup.laps} LAPS`, { fontSize: 15 }) === 'clicked') {
    sfxClick();
    setup.laps = setup.laps === 3 ? 5 : 3;
  }
  // v4: difficulty — ROOKIE / PRO / APEX, with the score trade-off shown.
  ctx.fillText('DIFFICULTY:', 300, by + 18);
  let dx = 420;
  for (const id of DIFFICULTY_ORDER) {
    const d = DIFFICULTY[id];
    const w = 100;
    const btn = { x: dx, y: by, w, h: 36 };
    const selected = setup.difficulty === id;
    if (drawButton(ctx, input, btn, d.name, {
      fontSize: 14, accent: selected ? '#ff7a2a' : undefined,
    }) === 'clicked') {
      sfxClick();
      setup.difficulty = id;
    }
    dx += w + 10;
  }
  ctx.font = '12px monospace';
  ctx.fillStyle = '#9fb4d8';
  ctx.fillText(DIFFICULTY[setup.difficulty].desc, 420, by + 52);
  const canStart = isChamp ? setup.picked.length === 3 : true;
  const startLabel = isChamp ? 'START CHAMPIONSHIP' : 'START RACE';
  const startBtn = { x: viewW / 2 - 170, y: by + 70, w: 340, h: 44 };
  if (drawButton(ctx, input, startBtn, startLabel, { accent: '#ffd319', disabled: !canStart }) === 'clicked') {
    sfxClick();
    G.startRace();
  }
  const backBtn = { x: viewW - 150, y: by + 70, w: 110, h: 36 };
  if (drawButton(ctx, input, backBtn, 'BACK', { fontSize: 15 }) === 'clicked') {
    sfxClick();
    G.screen = 'title';
  }
  if (input.wasPressed('back')) G.screen = 'title';
  if (input.wasPressed('confirm') && canStart) G.startRace();
  ctx.restore();
}
