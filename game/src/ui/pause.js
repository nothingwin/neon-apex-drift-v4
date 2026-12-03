// NEON APEX DRIFT v4 — ui/pause.js
// Pause overlay: the race keeps rendering behind a dimmed panel with
// resume / restart / quit, the control recap, and the current race state
// (position, lap, time) so the pause itself stays informative.

import { drawButton, drawPanel } from './buttons.js';
import { sfxClick } from '../audio/sfx.js';
import { formatTime } from '../util.js';

export function drawPause(ctx, G) {
  const { viewW, viewH } = G;
  const input = G.input;
  const race = G.race;

  ctx.save();
  ctx.fillStyle = 'rgba(3, 5, 14, 0.72)';
  ctx.fillRect(0, 0, viewW, viewH);

  const pw = 460;
  const ph = 380;
  const px = viewW / 2 - pw / 2;
  const py = viewH / 2 - ph / 2;
  drawPanel(ctx, px, py, pw, ph, 'PAUSED', '#22e6ff');

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (race) {
    const p = race.player;
    ctx.font = '16px monospace';
    ctx.fillStyle = '#c8d4e8';
    ctx.fillText(
      `${race.trackDef.name} · LAP ${Math.min(p.lap, race.laps)}/${race.laps} · P${p.position}/${race.cars.length} · ${formatTime(race.raceTime)}`,
      viewW / 2, py + 66,
    );
    ctx.fillText(`SCORE ${p.score.toLocaleString('en-US')} PTS · DRIFT ${Math.round(p.driftScore)}`, viewW / 2, py + 92);
  }
  ctx.font = '14px monospace';
  ctx.fillStyle = '#9fb4d8';
  ctx.fillText('ARROWS / WASD — drive', viewW / 2, py + 130);
  ctx.fillText('SPACE — boost (drift to refill)', viewW / 2, py + 154);
  ctx.fillText('R — respawn on the racing line', viewW / 2, py + 178);
  ctx.fillText('M — mute · P / ESC — resume', viewW / 2, py + 202);

  const bw = 300;
  const bh = 46;
  const bx = viewW / 2 - bw / 2;
  let by = py + 228;
  if (drawButton(ctx, input, { x: bx, y: by, w: bw, h: bh }, 'RESUME', { accent: '#22e6ff' }) === 'clicked') {
    sfxClick();
    G.screen = 'race';
  }
  by += bh + 12;
  if (drawButton(ctx, input, { x: bx, y: by, w: bw, h: bh }, 'RESTART RACE', { accent: '#ffd319' }) === 'clicked') {
    sfxClick();
    G.restartRace();
  }
  by += bh + 12;
  if (drawButton(ctx, input, { x: bx, y: by, w: bw, h: bh }, 'QUIT TO TITLE', { accent: '#ff2a6d' }) === 'clicked') {
    sfxClick();
    G.quitToTitle();
  }
  if (input.wasPressed('pause') || input.wasPressed('back') || input.wasPressed('confirm')) {
    G.screen = 'race';
  }
  ctx.restore();
}
