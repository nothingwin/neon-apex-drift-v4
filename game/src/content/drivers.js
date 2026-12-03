// NEON APEX DRIFT v4 — content/drivers.js
// Twelve original drivers. Each has a livery (body colour, accent, spoiler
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
  {
    id: 'sable',
    name: 'SABLE OKAFOR',
    short: 'SABLE',
    team: 'Marina Lights GP',
    color: '#ff5ce1', accent: '#1a0a24', spoiler: 'wing', stripe: 'twin',
    top: 522, accel: 296, grip: 1.01,
    style: 'steady',
    desc: 'Harbour-born, rain-raised. Fastest when the track is wet and everyone else is lifting.',
    ai: true,
  },
  {
    id: 'iko',
    name: 'IKO TANAKA',
    short: 'IKO',
    team: 'Summit Works',
    color: '#4d7cff', accent: '#d8e4ff', spoiler: 'ducktail', stripe: 'slash',
    top: 511, accel: 314, grip: 1.02,
    style: 'blocker',
    desc: 'Mountain-test driver. Parks the car on the apex and dares you to go around the outside.',
    ai: true,
  },
  {
    id: 'vera',
    name: 'VERA LINDQVIST',
    short: 'VERA',
    team: 'Aurora North',
    color: '#e8f4ff', accent: '#123a4a', spoiler: 'wing', stripe: 'center',
    top: 526, accel: 294, grip: 0.99,
    style: 'diver',
    desc: 'Ice-rally convert with zero fear of the brakes. Out-brakes the whole field into every hairpin.',
    ai: true,
  },
  {
    id: 'ash',
    name: 'ASH RIVERA',
    short: 'ASH',
    team: 'Switchback Crew',
    color: '#c8ff2a', accent: '#1e2a00', spoiler: 'none', stripe: 'slash',
    top: 517, accel: 308, grip: 0.98,
    style: 'rookie',
    desc: 'Youngest on the grid, quickest over one lap, still learning that races are longer than one lap.',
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
  // The grid holds 8 cars: 7 rivals rotate in from the 11-driver roster,
  // so every race has a different field and the new drivers get seat time.
  return [...rivals.slice(0, 7), DRIVERS[0]];
}

// The full 12-driver roster, for the driver-select screen: name, team,
// livery colours and the three stats that decide a race.
export function rosterSummary() {
  return DRIVERS.map((d) => ({
    id: d.id,
    name: d.name,
    short: d.short,
    team: d.team,
    color: d.color,
    accent: d.accent,
    top: d.top,
    accel: d.accel,
    grip: d.grip,
    style: d.style,
    desc: d.desc,
    ai: d.ai,
  }));
}

// Rivalry pick: the strongest AI on a given stat, for the records screen's
// "driver to beat" line. Pure data, no race state involved.
export function statLeaders() {
  const ai = DRIVERS.filter((d) => d.ai);
  const by = (key) => [...ai].sort((a, b) => b[key] - a[key])[0];
  return { top: by('top'), accel: by('accel'), grip: by('grip') };
}
