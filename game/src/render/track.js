// NEON APEX DRIFT v4 — render/track.js
// The asphalt itself: a wide dark stroke for the runoff, the road surface,
// twin neon edge lines, a dashed centre line, red-white curbs where the
// road bends hard, and the checkered start line. The outline path is built
// once per circuit and reused every frame (Path2D), so the per-frame cost
// is a handful of strokes.

export function buildTrackPaths(circuit) {
  const pts = circuit.samples;
  const path = new Path2D();
  path.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) path.lineTo(pts[i].x, pts[i].y);
  path.closePath();

  // Offset paths for the two edge lines.
  const edge = (side) => {
    const p = new Path2D();
    const hw = circuit.halfWidth;
    p.moveTo(pts[0].x + pts[0].nx * side * hw, pts[0].y + pts[0].ny * side * hw);
    for (let i = 1; i < pts.length; i++) {
      p.lineTo(pts[i].x + pts[i].nx * side * hw, pts[i].y + pts[i].ny * side * hw);
    }
    p.closePath();
    return p;
  };

  // Curb segments: runs where curvature is high.
  const curbs = [];
  let run = null;
  for (let i = 0; i < pts.length; i++) {
    const hard = Math.abs(pts[i].curv) > 0.055;
    if (hard && !run) run = { start: i, side: pts[i].curv > 0 ? -1 : 1 };
    if ((!hard || i === pts.length - 1) && run) {
      run.end = i;
      if (run.end - run.start > 8) curbs.push(run);
      run = null;
    }
  }

  return { path, edgeL: edge(-1), edgeR: edge(1), curbs };
}

export function drawTrack(ctx, circuit, paths, time) {
  const hw = circuit.halfWidth;
  // Runoff: a wide, slightly lighter band under the road.
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#0a0e20';
  ctx.lineWidth = hw * 2 + 44;
  ctx.stroke(paths.path);
  // Asphalt.
  ctx.strokeStyle = '#181d33';
  ctx.lineWidth = hw * 2;
  ctx.stroke(paths.path);
  // Subtle asphalt texture: a darker inner stroke.
  ctx.strokeStyle = '#141828';
  ctx.lineWidth = hw * 2 - 26;
  ctx.stroke(paths.path);

  // Curbs: alternating red/white blocks on the outside of hard corners.
  for (const run of paths.curbs) {
    const pts = circuit.samples;
    for (let i = run.start; i < run.end; i += 2) {
      const p = pts[i];
      const block = Math.floor(i / 2) % 2 === 0;
      ctx.fillStyle = block ? '#ff2a3c' : '#f2f2f2';
      ctx.save();
      ctx.translate(p.x + p.nx * run.side * (hw + 8), p.y + p.ny * run.side * (hw + 8));
      ctx.rotate(Math.atan2(p.ty, p.tx));
      ctx.fillRect(-7, -7, 14, 14);
      ctx.restore();
    }
  }

  // Centre dashes.
  ctx.strokeStyle = 'rgba(220, 230, 255, 0.28)';
  ctx.lineWidth = 3;
  ctx.setLineDash([26, 34]);
  ctx.stroke(paths.path);
  ctx.setLineDash([]);

  // Neon edge lines: a soft wide glow stroke, then a bright core.
  for (const [path, color] of [[paths.edgeL, '#22e6ff'], [paths.edgeR, '#ff2a6d']]) {
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 9;
    ctx.stroke(path);
    ctx.globalAlpha = 0.95;
    ctx.lineWidth = 3;
    ctx.stroke(path);
    ctx.globalAlpha = 1;
  }

  // Start/finish: a checkered band across the road at s = 0.
  drawFinishBand(ctx, circuit);
}

export function drawFinishBand(ctx, circuit) {
  const p = circuit.samples[0];
  const hw = circuit.halfWidth;
  const rows = 2;
  const cols = 12;
  const w = (hw * 2) / cols;
  const h = 14;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(Math.atan2(p.ty, p.tx));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#ffffff' : '#0a0a0a';
      ctx.fillRect(-hw + c * w, -h + r * h, w, h);
    }
  }
  ctx.restore();
}
