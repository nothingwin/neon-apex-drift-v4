// NEON APEX DRIFT v4 — render/cars.js
// Top-down cars, told apart by silhouette: body shape, spoiler type
// (wing / ducktail / none), stripe style (centre / twin / slash) and
// livery colour. The player gets a white outline and a name tag; rivals
// get a small position badge. Boost adds a flame glow at the exhausts,
// drifting adds a visible slide angle (the car is drawn at its heading,
// the velocity vector does the rest).

import { CAR_LENGTH, CAR_WIDTH } from '../config.js';

export function drawCar(ctx, car, time, isPlayer) {
  const d = car.driver;
  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.angle);

  // Ground shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(2, 3, CAR_LENGTH * 0.55, CAR_WIDTH * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boost flame glow behind the exhausts.
  if (car.boosting) {
    ctx.fillStyle = 'rgba(255, 122, 42, 0.75)';
    const fl = 14 + Math.sin(time * 40) * 5;
    ctx.beginPath();
    ctx.moveTo(-CAR_LENGTH / 2, -6);
    ctx.lineTo(-CAR_LENGTH / 2 - fl, 0);
    ctx.lineTo(-CAR_LENGTH / 2, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 211, 25, 0.9)';
    ctx.beginPath();
    ctx.moveTo(-CAR_LENGTH / 2, -3);
    ctx.lineTo(-CAR_LENGTH / 2 - fl * 0.6, 0);
    ctx.lineTo(-CAR_LENGTH / 2, 3);
    ctx.closePath();
    ctx.fill();
  }

  // Body.
  ctx.fillStyle = d.color;
  roundRect(ctx, -CAR_LENGTH / 2, -CAR_WIDTH / 2, CAR_LENGTH, CAR_WIDTH, 6);
  ctx.fill();
  // Nose highlight.
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  roundRect(ctx, CAR_LENGTH / 2 - 12, -CAR_WIDTH / 2 + 2, 10, CAR_WIDTH - 4, 4);
  ctx.fill();
  // Windshield + rear window.
  ctx.fillStyle = '#0a0e1e';
  roundRect(ctx, 2, -CAR_WIDTH / 2 + 3, 10, CAR_WIDTH - 6, 3);
  ctx.fill();
  roundRect(ctx, -CAR_LENGTH / 2 + 6, -CAR_WIDTH / 2 + 3, 6, CAR_WIDTH - 6, 3);
  ctx.fill();
  // Stripe.
  ctx.fillStyle = d.accent;
  if (d.stripe === 'center') {
    ctx.fillRect(-CAR_LENGTH / 2 + 2, -2.5, CAR_LENGTH - 4, 5);
  } else if (d.stripe === 'twin') {
    ctx.fillRect(-CAR_LENGTH / 2 + 2, -6, CAR_LENGTH - 4, 3);
    ctx.fillRect(-CAR_LENGTH / 2 + 2, 3, CAR_LENGTH - 4, 3);
  } else if (d.stripe === 'slash') {
    ctx.save();
    ctx.translate(0, 0);
    ctx.rotate(0.5);
    ctx.fillRect(-CAR_LENGTH / 2, -3, CAR_LENGTH, 5);
    ctx.restore();
  }
  // Spoiler by type.
  if (d.spoiler === 'wing') {
    ctx.fillStyle = '#0c1020';
    ctx.fillRect(-CAR_LENGTH / 2 - 3, -CAR_WIDTH / 2 - 2, 5, CAR_WIDTH + 4);
    ctx.fillStyle = d.accent;
    ctx.fillRect(-CAR_LENGTH / 2 - 3, -CAR_WIDTH / 2 - 2, 2, CAR_WIDTH + 4);
  } else if (d.spoiler === 'ducktail') {
    ctx.fillStyle = '#0c1020';
    ctx.beginPath();
    ctx.moveTo(-CAR_LENGTH / 2, -CAR_WIDTH / 2);
    ctx.lineTo(-CAR_LENGTH / 2 - 5, -CAR_WIDTH / 2 + 2);
    ctx.lineTo(-CAR_LENGTH / 2 - 5, CAR_WIDTH / 2 - 2);
    ctx.lineTo(-CAR_LENGTH / 2, CAR_WIDTH / 2);
    ctx.closePath();
    ctx.fill();
  }
  // Wheels.
  ctx.fillStyle = '#05070d';
  const wy = CAR_WIDTH / 2 - 1;
  ctx.fillRect(-12, -wy - 3, 9, 5);
  ctx.fillRect(8, -wy - 3, 9, 5);
  ctx.fillRect(-12, wy - 2, 9, 5);
  ctx.fillRect(8, wy - 2, 9, 5);
  // Headlights.
  ctx.fillStyle = '#fff8c8';
  ctx.fillRect(CAR_LENGTH / 2 - 1, -CAR_WIDTH / 2 + 4, 2, 3);
  ctx.fillRect(CAR_LENGTH / 2 - 1, CAR_WIDTH / 2 - 7, 2, 3);

  // Player outline.
  if (isPlayer) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    roundRect(ctx, -CAR_LENGTH / 2 - 2, -CAR_WIDTH / 2 - 2, CAR_LENGTH + 4, CAR_WIDTH + 4, 7);
    ctx.stroke();
  }
  ctx.restore();

  // Labels (unrotated, above the car).
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  if (isPlayer) {
    ctx.font = 'bold 12px monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('YOU', car.x, car.y - CAR_WIDTH / 2 - 8);
  } else {
    ctx.font = 'bold 11px monospace';
    ctx.fillStyle = d.color;
    ctx.fillText(`P${car.position} ${d.short}`, car.x, car.y - CAR_WIDTH / 2 - 8);
  }
  ctx.restore();
}

export function drawPickup(ctx, pickup, time) {
  const bob = Math.sin(time * 3 + pickup.s * 0.01) * 3;
  const pulse = 1 + Math.sin(time * 5) * 0.08;
  ctx.save();
  ctx.translate(pickup.x, pickup.y + bob);
  ctx.scale(pulse, pulse);
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = pickupColor(pickup.type);
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#0a0e20';
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = pickupColor(pickup.type);
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = pickupColor(pickup.type);
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(pickupGlyph(pickup.type), 0, 1);
  ctx.restore();
}

export function pickupColor(type) {
  const map = {
    nitro: '#ff2a6d', turbo: '#ffd319', grip: '#7CFF6B', aero: '#22e6ff',
    shield: '#b967ff', cell: '#ffffff', slip: '#7fe8d4', pit: '#ff9f43',
    overdrive: '#ff7a2a', surge: '#ff5ce1',
  };
  return map[type] || '#ffffff';
}

export function pickupGlyph(type) {
  const map = {
    nitro: 'N', turbo: 'T', grip: 'G', aero: 'A', shield: 'S',
    cell: 'C', slip: 'D', pit: 'P', overdrive: 'X', surge: 'B',
  };
  return map[type] || '?';
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
