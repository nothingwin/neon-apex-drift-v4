// NEON APEX DRIFT v4 — content/drivers.js
// Eight original drivers. Each has a livery (body colour, accent, spoiler
// and stripe style — the renderer tells them apart by silhouette, not just
// colour), base stats and an AI personality that changes how they race:
// blockers defend, divers brake late, rookies wobble, veterans stay metronomic.

export const DRIVERS = [
  {
    id: 'vex',
    name: 'YOU · VEX-9',
    short: 'VEX',
    team: 'Apex Works',
    color: '#22e6ff', accent: '#ffffff', spoiler: 'wing', stripe: 'center',
    top: 520, accel: 300, grip: 1.0,
    style: 'player',
    desc: 'Your car. Balanced in everything, brilliant at nothing — until the upgrades land.',
    ai: false,
  },
  {
    id: 'nova',
    name: 'NOVA KANE',
    short: 'NOVA',
    team: 'Solar Flare GP',
    color: '#ff2a6d', accent: '#ffd319', spoiler: 'wing', stripe: 'twin',
    top: 528, accel: 292, grip: 0.98,
    style: 'diver',
    desc: 'Brakes later than physics allows. Sometimes it works. Sometimes it is a wall.',
    ai: true,
  },
  {
    id: 'rex',
    name: 'REX OKONKWO',
    short: 'REX',
    team: 'Ironclad Racing',
    color: '#ffd319', accent: '#1a1a1a', spoiler: 'ducktail', stripe: 'slash',
    top: 512, accel: 312, grip: 1.02,
    style: 'blocker',
    desc: 'Moves across to cover the inside line the moment you show a nose. Passing him is a negotiation.',
    ai: true,
  },
  {
    id: 'mira',
    name: 'MIRA SOLANO',
    short: 'MIRA',
    team: 'Crystal Works',
    color: '#b967ff', accent: '#7fe8d4', spoiler: 'wing', stripe: 'center',
    top: 524, accel: 298, grip: 1.01,
    style: 'steady',
    desc: 'Metronome. Same line, same braking point, every lap. Beat her by being braver, not faster.',
    ai: true,
  },
  {
    id: 'juno',
    name: 'JUNO PARK',
    short: 'JUNO',
    team: 'Harbor Lights',
    color: '#7CFF6B', accent: '#0a2a12', spoiler: 'none', stripe: 'twin',
    top: 516, accel: 306, grip: 0.99,
    style: 'rookie',
    desc: 'Quick over one lap, ragged over three. Her mistakes are your overtakes — if you are patient.',
    ai: true,
  },
  {
    id: 'dante',
    name: 'DANTE VOSS',
    short: 'DANTE',
    team: 'Volcano Syndicate',
    color: '#ff7a2a', accent: '#2a0a00', spoiler: 'wing', stripe: 'slash',
    top: 530, accel: 288, grip: 0.97,
    style: 'aggressive',
    desc: 'Fastest car on the grid and he knows it. Shoves wide, squeezes gaps, never lifts first.',
    ai: true,
  },
  {
    id: 'luna',
    name: 'LUNA IWASAKI',
    short: 'LUNA',
    team: 'Glacier Aurora',
    color: '#8affd8', accent: '#123a4a', spoiler: 'ducktail', stripe: 'center',
    top: 518, accel: 300, grip: 1.03,
    style: 'steady',
    desc: 'Ice-racing pedigree. Untouchable in the wet, unbothered by fog, always exactly where she wants to be.',
    ai: true,
  },
  {
    id: 'kade',
    name: 'KADE MERCER',
    short: 'KADE',
    team: 'Dune Runners',
    color: '#ff9f43', accent: '#3a1e00', spoiler: 'none', stripe: 'twin',
    top: 514, accel: 304, grip: 1.0,
    style: 'diver',
    desc: 'Drift-first driver. Slides the car through corners the rest of the field brakes for.',
    ai: true,
  },
];

export function driverById(id) {
  return DRIVERS.find((d) => d.id === id) || DRIVERS[0];
}

// Grid order for a race: the player always starts last (P8) — the fight
// forward is the game. Rivals are shuffled ahead of them.
export function gridOrder(rng) {
  const rivals = DRIVERS.filter((d) => d.ai);
  for (let i = rivals.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = rivals[i];
    rivals[i] = rivals[j];
    rivals[j] = t;
  }
  return [...rivals, DRIVERS[0]];
}
