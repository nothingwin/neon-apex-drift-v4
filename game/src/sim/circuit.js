// NEON APEX DRIFT v4 — sim/circuit.js
// The track as a closed Catmull-Rom spline. Samples the loop into evenly
// spaced points with tangents, normals and cumulative distance, then answers
// the three questions the rest of the game asks constantly: where is (s, d)
// in the world, what is the nearest (s, d) for a world point, and how hard
// does the road bend ahead.

import { makeRng } from '../rng.js';

const SAMPLES_PER_SEGMENT = 26;

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (
    (2 * p1)
    + (-p0 + p2) * t
    + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2
    + (-p0 + 3 * p1 - 3 * p2 + p3) * t3
  );
}

export function buildCircuit(def, seed) {
  const pts = def.points;
  const n = pts.length;
  const raw = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    for (let j = 0; j < SAMPLES_PER_SEGMENT; j++) {
      const t = j / SAMPLES_PER_SEGMENT;
      raw.push({
        x: catmullRom(p0[0], p1[0], p2[0], p3[0], t),
        y: catmullRom(p0[1], p1[1], p2[1], p3[1], t),
      });
    }
  }
  // Tangents, normals, cumulative distance.
  const samples = raw.map((p, i) => {
    const a = raw[(i - 1 + raw.length) % raw.length];
    const b = raw[(i + 1) % raw.length];
    let tx = b.x - a.x;
    let ty = b.y - a.y;
    const len = Math.hypot(tx, ty) || 1;
    tx /= len;
    ty /= len;
    return { x: p.x, y: p.y, tx, ty, nx: -ty, ny: tx, dist: 0, curv: 0 };
  });
  let length = 0;
  for (let i = 0; i < samples.length; i++) {
    const a = samples[i];
    const b = samples[(i + 1) % samples.length];
    const seg = Math.hypot(b.x - a.x, b.y - a.y);
    a.dist = length;
    length += seg;
  }
  // Curvature per sample: angle change per unit distance, smoothed.
  for (let i = 0; i < samples.length; i++) {
    const a = samples[(i - 6 + samples.length) % samples.length];
    const b = samples[(i + 6) % samples.length];
    const a0 = Math.atan2(a.ty, a.tx);
    const a1 = Math.atan2(b.ty, b.tx);
    let d = a1 - a0;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    samples[i].curv = d;
  }

  const circuit = {
    def,
    samples,
    length,
    halfWidth: def.halfWidth,
    seed: seed ?? 7,
    rng: makeRng(seed ?? 7),
  };

  circuit.indexAt = function indexAt(s) {
    const wrapped = ((s % length) + length) % length;
    let lo = 0;
    let hi = samples.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (samples[mid].dist <= wrapped) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  };

  circuit.poseAt = function poseAt(s, d) {
    const i = circuit.indexAt(s);
    const p = samples[i];
    const q = samples[(i + 1) % samples.length];
    const span = (q.dist - p.dist + length) % length || 1;
    const wrapped = ((s % length) + length) % length;
    const f = Math.min(1, Math.max(0, (wrapped - p.dist) / span));
    const x = p.x + (q.x - p.x) * f + p.nx * d;
    const y = p.y + (q.y - p.y) * f + p.ny * d;
    const angle = Math.atan2(p.ty, p.tx);
    return { x, y, angle };
  };

  // How much the road bends `ahead` px from s (radians per px, signed).
  circuit.bendAt = function bendAt(s, ahead) {
    const a0 = Math.atan2(samples[circuit.indexAt(s)].ty, samples[circuit.indexAt(s)].tx);
    const a1 = Math.atan2(samples[circuit.indexAt(s + ahead)].ty, samples[circuit.indexAt(s + ahead)].tx);
    let d = a1 - a0;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d / Math.max(1, ahead);
  };

  // Nearest (s, d) for a world point — respawn and off-track checks.
  circuit.nearest = function nearest(x, y) {
    let best = 0;
    let bestD2 = Infinity;
    for (let i = 0; i < samples.length; i += 3) {
      const p = samples[i];
      const dx = x - p.x;
      const dy = y - p.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestD2) {
        bestD2 = d2;
        best = i;
      }
    }
    // Refine around the coarse winner.
    for (let k = -3; k <= 3; k++) {
      const i = (best + k + samples.length) % samples.length;
      const p = samples[i];
      const dx = x - p.x;
      const dy = y - p.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestD2) {
        bestD2 = d2;
        best = i;
      }
    }
    const p = samples[best];
    return { s: p.dist, d: (x - p.x) * p.nx + (y - p.y) * p.ny, dist: Math.sqrt(bestD2) };
  };

  return circuit;
}

// Fit the whole circuit inside a rectangle, for the minimap and the
// title-screen backdrop.
export function circuitViewport(circuit, viewW, viewH, margin) {
  const m = margin ?? 40;
  const sx = (viewW - m * 2) / circuit.def.world.w;
  const sy = (viewH - m * 2) / circuit.def.world.h;
  const scale = Math.min(sx, sy);
  const ox = (viewW - circuit.def.world.w * scale) / 2;
  const oy = (viewH - circuit.def.world.h * scale) / 2;
  return { scale, ox, oy };
}
