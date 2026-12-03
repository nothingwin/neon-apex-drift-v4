// NEON APEX DRIFT v4 — content/pickups.js
// Fourteen pickups that spawn on the racing line. Each has a colour, a glyph,
// a duration and an effect the physics and race modules apply. Rivals can
// grab them too — a pickup is a race for the racing line, not a free gift.

export const PICKUPS = [
  { id: 'nitro', name: 'NITRO', glyph: 'N', color: '#ff2a6d', dur: 0, desc: '+40 boost meter instantly' },
  { id: 'turbo', name: 'TURBO', glyph: 'T', color: '#ffd319', dur: 6, desc: '+12% top speed for 6s' },
  { id: 'grip', name: 'GRIP', glyph: 'G', color: '#7CFF6B', dur: 8, desc: '+25% grip for 8s' },
  { id: 'aero', name: 'AERO', glyph: 'A', color: '#22e6ff', dur: 8, desc: '+18% cornering grip for 8s' },
  { id: 'shield', name: 'SHIELD', glyph: 'S', color: '#b967ff', dur: 10, desc: 'No slowdown from contact for 10s' },
  { id: 'cell', name: 'BOOST CELL', glyph: 'C', color: '#ffffff', dur: 0, desc: 'Refills the boost meter to full' },
  { id: 'slip', name: 'SLIPSTREAM', glyph: 'D', color: '#7fe8d4', dur: 7, desc: '+15% top speed while drafting for 7s' },
  { id: 'pit', name: 'PIT CREW', glyph: 'P', color: '#ff9f43', dur: 0, desc: 'Repairs wall damage: +500 score, clears slowdown' },
  { id: 'overdrive', name: 'OVERDRIVE', glyph: 'X', color: '#ff7a2a', dur: 8, desc: 'Double score for 8s' },
  { id: 'surge', name: 'BOOST SURGE', glyph: 'B', color: '#ff5ce1', dur: 5, desc: 'Boost drains half as fast for 5s' },
  { id: 'rocket', name: 'ROCKET', glyph: 'R', color: '#ff3b30', dur: 5, desc: '+20% top speed for 5s' },
  { id: 'magnet', name: 'MAGNET', glyph: 'M', color: '#4d7cff', dur: 8, desc: '+15% grip and boost refills for 8s' },
  { id: 'chrono', name: 'CHRONO', glyph: 'H', color: '#c8ff2a', dur: 6, desc: 'Rivals run 8% slower for 6s' },
  { id: 'ghost', name: 'GHOST', glyph: 'O', color: '#e8f4ff', dur: 7, desc: 'Phase through traffic and walls for 7s' },
];

export function pickupById(id) {
  return PICKUPS.find((p) => p.id === id) || PICKUPS[0];
}

// Where pickups sit: fractions of lap length, spread along the racing line
// so the fast line and the pickup line are the same line.
export const PICKUP_SPOTS = [0.06, 0.16, 0.27, 0.38, 0.47, 0.58, 0.69, 0.79, 0.88, 0.96];
