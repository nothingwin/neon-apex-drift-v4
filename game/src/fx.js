// NEON APEX DRIFT v4 — fx.js
// The effects bus: particles (sparks, smoke, confetti, embers, rain),
// skid marks painted onto the asphalt, floating callouts ("OVERTAKE!",
// "DRIFT x4") and toast lines. Everything here is visual only — the race
// sim pushes events in, the renderer drains them out.

import { clamp } from './util.js';

export function createFx() {
  return {
    particles: [],
    skids: [], // {x,y,angle,life,maxLife} — capped, oldest fade first
    callouts: [], // {text, sub, color, t, life}
    toasts: [], // {text, t, life}
    flashes: [], // screen flashes {color, t, life}
  };
}

export function spawnParticles(fx, kind, x, y, opts = {}) {
  const n = opts.count ?? 8;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = (opts.speed ?? 120) * (0.4 + Math.random() * 0.9);
    fx.particles.push({
      kind,
      x, y,
      vx: Math.cos(a) * sp + (opts.vx ?? 0),
      vy: Math.sin(a) * sp + (opts.vy ?? 0),
      life: 0,
      maxLife: (opts.life ?? 0.7) * (0.6 + Math.random() * 0.8),
      size: (opts.size ?? 3) * (0.6 + Math.random() * 0.8),
      color: opts.color ?? '#ffffff',
      drag: opts.drag ?? 2.2,
      grow: opts.grow ?? 0,
      gravity: opts.gravity ?? 0,
    });
  }
  if (fx.particles.length > 900) fx.particles.splice(0, fx.particles.length - 900);
}

export function addSkid(fx, x, y, angle) {
  fx.skids.push({ x, y, angle, life: 0, maxLife: 9 });
  if (fx.skids.length > 420) fx.skids.splice(0, fx.skids.length - 420);
}

export function addCallout(fx, text, sub, color, life = 1.6) {
  fx.callouts.push({ text, sub: sub ?? '', color: color ?? '#22e6ff', t: 0, life });
  if (fx.callouts.length > 4) fx.callouts.shift();
}

export function addToast(fx, text, life = 3.2) {
  fx.toasts.push({ text, t: 0, life });
  if (fx.toasts.length > 3) fx.toasts.shift();
}

export function addFlash(fx, color, life = 0.35) {
  fx.flashes.push({ color, t: 0, life });
}

export function burstConfetti(fx, x, y, count = 120) {
  const colors = ['#22e6ff', '#ff2a6d', '#ffd319', '#7CFF6B', '#b967ff', '#ffffff'];
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
    const sp = 120 + Math.random() * 320;
    fx.particles.push({
      kind: 'confetti', x, y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: 0, maxLife: 1.6 + Math.random() * 1.4,
      size: 3 + Math.random() * 4,
      color: colors[i % colors.length],
      drag: 1.1, grow: 0, gravity: 260,
    });
  }
}

export function updateFx(fx, dt) {
  for (const p of fx.particles) {
    p.life += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += p.gravity * dt;
    const d = Math.max(0, 1 - p.drag * dt);
    p.vx *= d;
    p.vy *= d;
    p.size += p.grow * dt;
  }
  fx.particles = fx.particles.filter((p) => p.life < p.maxLife);
  for (const s of fx.skids) s.life += dt;
  fx.skids = fx.skids.filter((s) => s.life < s.maxLife);
  for (const c of fx.callouts) c.t += dt;
  fx.callouts = fx.callouts.filter((c) => c.t < c.life);
  for (const t of fx.toasts) t.t += dt;
  fx.toasts = fx.toasts.filter((t) => t.t < t.life);
  for (const f of fx.flashes) f.t += dt;
  fx.flashes = fx.flashes.filter((f) => f.t < f.life);
}

export function fxAlpha(item) {
  return clamp(1 - item.t / item.life, 0, 1);
}
