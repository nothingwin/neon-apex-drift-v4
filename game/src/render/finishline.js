// NEON APEX DRIFT v4 — render/finishline.js
// The start gantry: two posts and a beam over the finish line carrying
// the circuit name, plus the chevron boards that mark the final corner.
// Drawn in world space so the gantry is part of the track, not the HUD.

export function drawStartGantry(ctx, circuit) {
  const p = circuit.samples[0];
  const hw = circuit.halfWidth;
  const angle = Math.atan2(p.ty, p.tx);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(angle);
  // Posts.
  ctx.fillStyle = '#1a2340';
  ctx.fillRect(-6, -hw - 26, 12, 26);
  ctx.fillRect(-6, hw, 12, 26);
  // Beam.
  ctx.fillStyle = '#0c1226';
  ctx.fillRect(-8, -hw - 26, 16, hw * 2 + 52);
  ctx.strokeStyle = '#22e6ff';
  ctx.lineWidth = 2;
  ctx.strokeRect(-8, -hw - 26, 16, hw * 2 + 52);
  // Beam text (rotated to read along the road).
  ctx.fillStyle = '#22e6ff';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.save();
  ctx.rotate(Math.PI / 2);
  ctx.fillText(circuit.def.name, 0, 0, hw * 2);
  ctx.restore();
  // Checkered strip on the beam.
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#0a0a0a';
    ctx.fillRect(6, -hw + (i * hw * 2) / 10, 3, (hw * 2) / 10);
  }
  ctx.restore();
}

// Chevron boards before a hard corner: drawn at the given s, pointing
// into the bend. Called by the race renderer for the two hardest corners.
export function drawChevrons(ctx, circuit, s, dir) {
  const pose = circuit.poseAt(s, dir * (circuit.halfWidth + 34));
  ctx.save();
  ctx.translate(pose.x, pose.y);
  ctx.rotate(pose.angle);
  ctx.fillStyle = '#ff2a3c';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-14 + i * 12, -10);
    ctx.lineTo(-6 + i * 12, 0);
    ctx.lineTo(-14 + i * 12, 10);
    ctx.lineTo(-20 + i * 12, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
