// NEON APEX DRIFT v4 — camera.js
// Follow camera with speed-based zoom and trauma shake. The camera chases
// the player car, pulls back as speed rises so the road ahead stays
// readable, and kicks on wall scrapes, collisions and boost ignition.

import { clamp, lerp } from './util.js';
import { CAMERA } from './config.js';

export function createCamera() {
  return {
    x: 0, y: 0, zoom: 1,
    trauma: 0, // 0..1, decays; shake amplitude = trauma^2
    tx: 0, ty: 0, // target, for smoothing
  };
}

export function cameraFocus(cam, x, y, speed, dt) {
  cam.tx = x;
  cam.ty = y;
  const targetZoom = clamp(
    CAMERA.zoomMax - Math.abs(speed) * CAMERA.zoomSpeed,
    CAMERA.zoomMin, CAMERA.zoomMax,
  );
  cam.zoom = lerp(cam.zoom, targetZoom, 1 - Math.pow(0.001, dt));
  cam.x = lerp(cam.x, cam.tx, 1 - Math.pow(0.0001, dt));
  cam.y = lerp(cam.y, cam.ty, 1 - Math.pow(0.0001, dt));
  cam.trauma = Math.max(0, cam.trauma - CAMERA.shakeDecay * dt * 0.25);
}

export function cameraKick(cam, amount) {
  cam.trauma = clamp(cam.trauma + amount, 0, 1);
}

// Apply the camera transform to a context (call inside render, after the
// background is drawn). Returns the shake offset applied.
export function cameraApply(ctx, cam, viewW, viewH, time) {
  const sh = cam.trauma * cam.trauma;
  const ox = sh * 14 * (Math.sin(time * 91.7) + Math.sin(time * 47.3) * 0.6);
  const oy = sh * 14 * (Math.cos(time * 83.1) + Math.sin(time * 59.7) * 0.6);
  ctx.translate(viewW / 2, viewH / 2);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x + ox, -cam.y + oy);
  return { ox, oy };
}

// Snap the camera onto a point (used when a race or staged scene starts).
export function cameraSnap(cam, x, y) {
  cam.x = x;
  cam.y = y;
  cam.tx = x;
  cam.ty = y;
  cam.zoom = CAMERA.zoomMax;
  cam.trauma = 0;
}
