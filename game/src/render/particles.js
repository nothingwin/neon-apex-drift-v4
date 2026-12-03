// NEON APEX DRIFT v4 — render/particles.js
// Draws every particle the fx bus holds, by kind: sparks streak along
// their velocity, smoke grows and fades, flames flicker, confetti tumbles,
// and weather particles (rain streaks, embers, snow, sand, fog blobs) read
// their velocity from the weather sim.

export function drawParticles(ctx, particles) {
  ctx.save();
  for (const p of particles) {
    const a = Math.max(0, 1 - p.life / p.maxLife);
    switch (p.kind) {
      case 'spark': {
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = a;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
        ctx.stroke();
        break;
      }
      case 'smoke': {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = a * 0.4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'flame': {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * a + 1, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'confetti': {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = a;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.life * 6 + p.size);
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
        break;
      }
      default: {
        if (p.kind && p.kind.startsWith('weather-')) {
          drawWeatherParticle(ctx, p, a);
        }
        break;
      }
    }
  }
  ctx.restore();
}

function drawWeatherParticle(ctx, p, a) {
  const kind = p.kind.slice(8);
  const v = p.weatherVel || { x: 0, y: 0 };
  if (kind === 'rain') {
    ctx.strokeStyle = '#9fc8ff';
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - v.x * 0.03, p.y - v.y * 0.03);
    ctx.stroke();
  } else if (kind === 'ember') {
    ctx.fillStyle = '#ff9a3c';
    ctx.globalAlpha = 0.55 + a * 0.4;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'snow') {
    ctx.fillStyle = '#eef6ff';
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'sand') {
    ctx.strokeStyle = '#e8b06a';
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - v.x * 0.02, p.y - v.y * 0.02);
    ctx.stroke();
  } else if (kind === 'fog') {
    ctx.fillStyle = '#bfe8dc';
    ctx.globalAlpha = 0.05;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
