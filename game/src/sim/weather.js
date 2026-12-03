// NEON APEX DRIFT v4 — sim/weather.js
// Ambient weather particles: rain streaks, drifting embers, fog banks,
// sand and snow, all spawned around the camera view so the effect follows
// the race. Rain and sand also streak sideways with the wind; embers rise.

import { weatherById } from '../content/weather.js';

export function createWeatherState(themeId) {
  return {
    theme: weatherById(themeId),
    id: themeId,
    t: 0,
    drops: [], // ambient particles in world space, recycled around the view
  };
}

function spawnDrop(state, cam, viewW, viewH, random) {
  const spreadX = viewW / Math.max(0.6, cam.zoom) + 200;
  const spreadY = viewH / Math.max(0.6, cam.zoom) + 200;
  const kind = state.theme.fall;
  const d = {
    kind,
    x: cam.x + (random() - 0.5) * spreadX,
    y: cam.y + (random() - 0.5) * spreadY,
    vx: 0, vy: 0, size: 2, life: 0, maxLife: 3 + random() * 2,
  };
  if (kind === 'rain') { d.vx = -60 - random() * 40; d.vy = 620 + random() * 180; d.size = 9 + random() * 7; }
  else if (kind === 'ember') { d.vx = (random() - 0.5) * 30; d.vy = -40 - random() * 60; d.size = 2 + random() * 3; }
  else if (kind === 'snow') { d.vx = (random() - 0.5) * 60; d.vy = 50 + random() * 60; d.size = 2 + random() * 3; }
  else if (kind === 'sand') { d.vx = 320 + random() * 160; d.vy = 30 + random() * 60; d.size = 1.5 + random() * 2; }
  else if (kind === 'fog') { d.vx = 12 + random() * 20; d.vy = 4; d.size = 60 + random() * 90; }
  // New themes: drizzle is fine fast rain with almost no wind; gale is a
  // sideways blast that carries grit across the ridge.
  else if (kind === 'drizzle') { d.vx = -20 - random() * 20; d.vy = 420 + random() * 120; d.size = 4 + random() * 4; }
  else if (kind === 'gale') { d.vx = 380 + random() * 220; d.vy = -30 + random() * 60; d.size = 1.5 + random() * 2.5; }
  return d;
}

export function updateWeather(state, fx, cam, viewW, viewH, dt) {
  const theme = state.theme;
  state.t += dt;
  if (!theme.fall) return;
  // Top the pool up to the theme's count, recycling drops that aged out.
  while (state.drops.length < theme.fallCount) {
    state.drops.push(spawnDrop(state, cam, viewW, viewH, Math.random));
  }
  const spreadX = viewW / Math.max(0.6, cam.zoom) + 240;
  const spreadY = viewH / Math.max(0.6, cam.zoom) + 240;
  for (const d of state.drops) {
    d.life += dt;
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    if (d.kind === 'snow') d.x += Math.sin(state.t * 2 + d.life * 3) * 24 * dt;
    if (d.kind === 'fog') d.x += Math.sin(state.t * 0.4 + d.life) * 8 * dt;
    const dx = d.x - cam.x;
    const dy = d.y - cam.y;
    if (Math.abs(dx) > spreadX / 2 || Math.abs(dy) > spreadY / 2 || d.life > d.maxLife) {
      Object.assign(d, spawnDrop(state, cam, viewW, viewH, Math.random));
      d.life = 0;
    }
  }
  // Hand the ambient drops to the fx bus as a special particle kind the
  // renderer draws in world space (rain as streaks, fog as soft blobs).
  for (const d of state.drops) {
    fx.particles.push({
      kind: `weather-${d.kind}`, x: d.x, y: d.y, vx: 0, vy: 0,
      life: 0, maxLife: 0.05, size: d.size,
      color: theme.tint || '#ffffff', drag: 0, grow: 0, gravity: 0,
      weatherVel: { x: d.vx, y: d.vy },
    });
  }
  if (fx.particles.length > 1400) fx.particles.splice(0, fx.particles.length - 1400);
}
