// NEON APEX DRIFT v4 — render/skidmarks.js
// Skid marks: short dark dashes laid down by drifting rear wheels, fading
// over ~9 seconds. Drawn on the asphalt before the cars, so the road
// remembers where the slides happened.

export function drawSkids(ctx, skids) {
  ctx.save();
  ctx.lineCap = 'round';
  for (const s of skids) {
    const a = Math.max(0, 1 - s.life / s.maxLife) * 0.55;
    ctx.strokeStyle = `rgba(8, 8, 12, ${a.toFixed(3)})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    const dx = Math.cos(s.angle);
    const dy = Math.sin(s.angle);
    ctx.moveTo(s.x - dx * 9, s.y - dy * 9);
    ctx.lineTo(s.x + dx * 9, s.y + dy * 9);
    ctx.stroke();
  }
  ctx.restore();
}
