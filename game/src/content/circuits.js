// NEON APEX DRIFT v4 — content/circuits.js
// Eight original circuits. Each is a closed loop of control points in world
// space (about 2600x1700 units), a half-width, a grip factor, a weather
// theme and a sky palette. The spline module turns the points into the
// drivable track; the renderer and weather modules read the theme.

export const CIRCUITS = [
  {
    id: 'neon-bay',
    name: 'NEON BAY LOOP',
    tagline: 'Clear night · fast sweepers · harbour lights',
    world: { w: 2500, h: 1500 },
    points: [
      [300, 700], [520, 340], [980, 240], [1500, 300], [1980, 260],
      [2240, 560], [2100, 980], [2260, 1240], [1800, 1330], [1300, 1200],
      [900, 1360], [480, 1240], [260, 980],
    ],
    halfWidth: 58,
    grip: 1.0,
    weather: 'clear',
    sky: { top: '#070a1e', mid: '#0d1338', horizon: '#1c2a5e', glow: '#22e6ff' },
    decor: 'harbour',
    par: 12.0, // golden-lap par time (seconds)
    desc: 'The championship opener. Wide sweepers reward commitment; the harbour straight is the slipstream zone.',
  },
  {
    id: 'harbor-serpent',
    name: 'HARBOR SERPENT',
    tagline: 'Rain-slick S-curves · container canyon',
    world: { w: 2400, h: 1600 },
    points: [
      [400, 800], [700, 420], [1150, 520], [1050, 900], [1500, 760],
      [1980, 480], [2150, 900], [1750, 1150], [1900, 1420], [1300, 1380],
      [1050, 1150], [600, 1400], [320, 1120],
    ],
    halfWidth: 52,
    grip: 0.86,
    weather: 'rain',
    sky: { top: '#05070f', mid: '#0a0e22', horizon: '#14224a', glow: '#3fa9ff' },
    decor: 'containers',
    par: 12.8,
    desc: 'Rain on painted steel. Grip is low, the S-curves punish late braking, and the spray hides the braking points.',
  },
  {
    id: 'volcano-ridge',
    name: 'VOLCANO RIDGE',
    tagline: 'Ember dusk · long straights · one hairpin',
    world: { w: 2600, h: 1500 },
    points: [
      [350, 750], [800, 300], [1500, 260], [2150, 320], [2350, 700],
      [2050, 1050], [2250, 1300], [1600, 1250], [1200, 1420], [700, 1180],
      [900, 850], [500, 1050],
    ],
    halfWidth: 56,
    grip: 0.97,
    weather: 'embers',
    sky: { top: '#160608', mid: '#2a0e12', horizon: '#57200f', glow: '#ff7a2a' },
    decor: 'volcano',
    par: 13.2,
    // v4: mid-race weather shift — the ash storm breaks into rain on lap 2.
    shift: { to: 'rain', lap: 2, label: 'ASH STORM BREAKS — RAIN!' },
    desc: 'A blast down the lava straight, then the Ridge hairpin — brake at the ember gate or meet the wall.',
  },
  {
    id: 'crystal-docks',
    name: 'CRYSTAL DOCKS',
    tagline: 'Fog between the containers · technical',
    world: { w: 2400, h: 1550 },
    points: [
      [420, 700], [650, 380], [1150, 360], [1450, 640], [1150, 820],
      [1650, 900], [2050, 620], [2200, 1000], [1750, 1250], [1250, 1100],
      [1400, 1420], [800, 1350], [550, 1080],
    ],
    halfWidth: 50,
    grip: 0.94,
    weather: 'fog',
    sky: { top: '#081018', mid: '#0d1a26', horizon: '#1a3242', glow: '#7fe8d4' },
    decor: 'docks',
    par: 12.8,
    desc: 'Fog eats the sightlines. Short straights, late apexes, and cranes looming out of the mist.',
  },
  {
    id: 'solar-dunes',
    name: 'SOLAR DUNES',
    tagline: 'Sunset sand storm · drifting paradise',
    world: { w: 2500, h: 1550 },
    points: [
      [380, 780], [700, 400], [1300, 320], [1900, 420], [2220, 760],
      [1950, 1150], [2150, 1350], [1500, 1300], [1000, 1450], [620, 1180],
      [850, 900], [420, 1080],
    ],
    halfWidth: 60,
    grip: 0.9,
    weather: 'sand',
    sky: { top: '#1a0d16', mid: '#3a1626', horizon: '#8a3a1e', glow: '#ffb347' },
    decor: 'dunes',
    par: 12.5,
    // v4: mid-race weather shift — the sand blows clear on lap 2.
    shift: { to: 'clear', lap: 2, label: 'SAND CLEARS — SUNSET!' },
    desc: 'Sand on the line, sun in your eyes. The dunes reward long, lazy drifts — and punish greed.',
  },
  {
    id: 'glacier-pass',
    name: 'GLACIER PASS',
    tagline: 'Aurora night · ice patches · cliff edge',
    world: { w: 2450, h: 1550 },
    points: [
      [400, 800], [750, 380], [1250, 420], [1100, 780], [1600, 700],
      [2050, 420], [2180, 850], [1800, 1180], [1950, 1400], [1350, 1330],
      [1050, 1080], [600, 1380], [330, 1050],
    ],
    halfWidth: 54,
    grip: 0.88,
    weather: 'snow',
    sky: { top: '#04081a', mid: '#0a1230', horizon: '#123a4a', glow: '#8affd8' },
    decor: 'glacier',
    par: 13.1,
    // v4: mid-race weather shift — snow thickens into fog on lap 2.
    shift: { to: 'fog', lap: 2, label: 'SNOW THICKENS — FOG!' },
    desc: 'Aurora overhead, black ice under the tyres. The Pass is the fastest circuit — and the least forgiving.',
  },
  {
    id: 'marina-lights',
    name: 'MARINA LIGHTS',
    tagline: 'Harbour night · drizzle · neon reflections',
    world: { w: 2500, h: 1600 },
    points: [
      [380, 820], [720, 380], [1180, 420], [1620, 300], [2050, 420],
      [2280, 780], [1980, 1080], [2140, 1360], [1560, 1420], [1180, 1180],
      [760, 1420], [420, 1180], [300, 980],
    ],
    halfWidth: 55,
    grip: 0.93,
    weather: 'drizzle',
    sky: { top: '#050816', mid: '#0c1430', horizon: '#1a2c58', glow: '#ff2a6d' },
    decor: 'marina',
    par: 13.4,
    // Marina shift: the drizzle thickens into full rain on lap 2.
    shift: { to: 'rain', lap: 2, label: 'DRIZZLE TURNS TO RAIN!' },
    desc: 'Neon on wet asphalt. The marina straight is the longest on the calendar — brake late into the yacht-basin hairpin or swim.',
  },
  {
    id: 'summit-switchback',
    name: 'SUMMIT SWITCHBACK',
    tagline: 'Mountain gale · hairpins · cliff drops',
    world: { w: 2600, h: 1600 },
    points: [
      [420, 760], [860, 360], [1400, 420], [1280, 780], [1780, 640],
      [2140, 360], [2320, 760], [1960, 1060], [2120, 1380], [1500, 1340],
      [1180, 1080], [680, 1400], [360, 1080],
    ],
    halfWidth: 50,
    grip: 0.9,
    weather: 'gale',
    sky: { top: '#0a0a18', mid: '#1a1430', horizon: '#3a2440', glow: '#b967ff' },
    decor: 'alpine',
    par: 14.1,
    // Summit shift: the gale drops on lap 2 and the mountain goes clear.
    shift: { to: 'clear', lap: 2, label: 'GALE DROPS — CLEAR AIR!' },
    desc: 'Six hairpins stacked up the mountain. The gale shoves the car sideways on the ridge — hold the line and the summit is yours.',
  },
];

export function circuitById(id) {
  return CIRCUITS.find((c) => c.id === id) || CIRCUITS[0];
}
