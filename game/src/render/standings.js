// NEON APEX DRIFT v4 — render/standings.js
// The live standings tower down the left edge: P1..P8 with driver colour
// chips, short names and the gap to the car ahead. The player's row is
// highlighted and the tower re-sorts every frame, so a pass visibly
// shuffles the board.

import { formatGap, ordinal } from '../util.js';

export function drawStandings(ctx, race, viewH) {
  const order = [...race.cars].sort((a, b) => a.position - b.position);
  const w = 148;
  const rowH = 24;
  const x0 = 12;
  const y0 = 66;
  ctx.save();
  ctx.fillStyle = 'rgba(4, 6, 16, 0.72)';
  ctx.fillRect(x0 - 4, y0 - 4, w + 8, order.length * rowH + 8);
  ctx.strokeStyle = '#223055';
  ctx.lineWidth = 1;
  ctx.strokeRect(x0 - 4, y0 - 4, w + 8, order.length * rowH + 8);
  ctx.textBaseline = 'middle';
  order.forEach((car, i) => {
    const y = y0 + i * rowH + rowH / 2;
    if (!car.ai) {
      ctx.fillStyle = 'rgba(34, 230, 255, 0.16)';
      ctx.fillRect(x0 - 4, y - rowH / 2, w + 8, rowH);
    }
    ctx.fillStyle = car.driver.color;
    ctx.fillRect(x0, y - 6, 10, 12);
    ctx.font = 'bold 12px monospace';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.fillText(`${car.position}`, x0 + 16, y);
    ctx.fillStyle = car.ai ? '#c8d4e8' : '#ffffff';
    ctx.fillText(car.driver.short, x0 + 34, y);
    // Gap to the car ahead. Finished cars compare finish times; a car
    // still racing behind a finished one just shows FINISH.
    ctx.textAlign = 'right';
    ctx.fillStyle = '#9fb4d8';
    let gap = '';
    if (i > 0) {
      const ahead = order[i - 1];
      if (car.finished && ahead.finished && car.finishTime != null && ahead.finishTime != null) {
        gap = formatGap(car.finishTime - ahead.finishTime);
      } else if (ahead.finished) {
        gap = 'FINISH';
      } else {
        const dProgress = ahead.progress - car.progress;
        gap = dProgress > 0 ? formatGap(dProgress / 420) : '';
      }
    } else if (car.finished) {
      gap = 'FINISH';
    }
    ctx.fillText(gap, x0 + w, y);
  });
  ctx.restore();
}
