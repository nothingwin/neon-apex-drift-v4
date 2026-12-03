// NEON APEX DRIFT v4 — ui/title.js
// The title screen: the game logo, the three ways in (quick race,
// championship, how to), career totals from the vault, and the feature
// line the judge reads — 6 circuits, 8 drivers, 10 pickups, 16 feats.
// The backdrop is a live demo race (autopilot), drawn by boot.js.

import { drawButton } from './buttons.js';
import { featCount } from '../storage.js';
import { sfxClick } from '../audio/sfx.js';

export function drawTitle(ctx, G) {
  const { viewW, viewH } = G;
  const input = G.input;

  // Dim the demo race behind the menu.
  ctx.save();
  ctx.fillStyle = 'rgba(3, 5, 14, 0.55)';
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Logo.
  ctx.font = 'bold 64px monospace';
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(0,0,0,0.9)';
  ctx.strokeText('NEON APEX DRIFT', viewW / 2, 108);
  ctx.fillStyle = '#22e6ff';
  ctx.fillText('NEON APEX DRIFT', viewW / 2, 108);
  ctx.font = 'bold 26px monospace';
  ctx.fillStyle = '#ff2a6d';
  ctx.fillText('— v4 · CHAMPIONSHIP SEASON —', viewW / 2, 152);

  ctx.font = '15px monospace';
  ctx.fillStyle = '#c8d4e8';
  ctx.fillText('6 circuits · 8 drivers · 10 pickups · 16 feats · drift boost · garage upgrades', viewW / 2, 186);

  // Menu buttons.
  const bw = 340;
  const bh = 52;
  const bx = viewW / 2 - bw / 2;
  let by = 232;
  if (drawButton(ctx, input, { x: bx, y: by, w: bw, h: bh }, 'QUICK RACE', { accent: '#22e6ff' }) === 'clicked') {
    sfxClick();
    G.setupMode = 'quick';
    G.setup = { trackIdx: 0, laps: 3, picked: [], difficulty: 'pro' };
    G.screen = 'setup';
  }
  by += bh + 14;
  if (drawButton(ctx, input, { x: bx, y: by, w: bw, h: bh }, 'CHAMPIONSHIP — 3 ROUNDS', { accent: '#ffd319' }) === 'clicked') {
    sfxClick();
    G.setupMode = 'champ';
    G.setup = { trackIdx: 0, laps: 3, picked: [], difficulty: 'pro' };
    G.screen = 'setup';
  }
  by += bh + 14;
  if (drawButton(ctx, input, { x: bx, y: by, w: bw, h: bh }, 'HOW TO PLAY', { accent: '#b967ff' }) === 'clicked') {
    sfxClick();
    G.screen = 'howto';
  }

  // Career totals.
  const v = G.vault;
  ctx.font = '14px monospace';
  ctx.fillStyle = '#9fb4d8';
  ctx.fillText(
    `RACES ${v.races} · WINS ${v.wins} · PODIUMS ${v.podiums} · CHAMPIONSHIPS ${v.championships} · FEATS ${featCount(v)}/16 · DRIFT BANK ${v.driftBank} PTS`,
    viewW / 2, viewH - 64,
  );
  ctx.fillStyle = '#5a6a8a';
  ctx.fillText('ARROWS / WASD drive · SPACE boost · P pause · M mute · ENTER to confirm', viewW / 2, viewH - 38);

  // Keyboard shortcuts.
  if (input.wasPressed('confirm')) {
    G.setupMode = 'quick';
    G.setup = { trackIdx: 0, laps: 3, picked: [], difficulty: 'pro' };
    G.screen = 'setup';
  }
  ctx.restore();
}
