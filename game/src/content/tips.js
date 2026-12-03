// NEON APEX DRIFT v4 — content/tips.js
// Race tips: one line of driving advice each, shown on the time-trial
// picker and rotated daily so the screen never says the same thing twice
// in a row. Tips are grouped by topic — braking, drifting, pickups,
// weather, the ghost — and a circuit can ask for its own tip first:
// the marina tip talks about wet braking, the summit tip about the gale,
// and every circuit falls back to the general pool when it has none.
//
// The picker reads tipOfDay() (seeded by the calendar date, so the whole
// day shares one tip) and tipForCircuit(id) (the circuit's own tip when
// one exists). Nothing here touches the vault or the sim.

export const TIPS = [
  { id: 'brake-late', topic: 'braking', text: 'Brake late, but brake once. Two stabs at the pedal cost more than one brave one.' },
  { id: 'brake-early-wet', topic: 'braking', text: 'In the wet, brake 20m earlier than you think. The grip is there — the spray lies about it.' },
  { id: 'drift-fill', topic: 'drifting', text: 'Drift fills boost. A slide through a sweeper is a free burst on the next straight.' },
  { id: 'drift-short', topic: 'drifting', text: 'Short drifts pay, long drifts cost. Straighten up the moment the nose points at the exit.' },
  { id: 'pickup-line', topic: 'pickups', text: 'Pickups sit on the racing line. The fast line and the pickup line are the same line.' },
  { id: 'pickup-save', topic: 'pickups', text: 'Save ROCKET for the longest straight — +20% top speed means nothing in a hairpin.' },
  { id: 'ghost-use', topic: 'pickups', text: 'GHOST phases through traffic. Use it to dive through a pack, not to hide from one car.' },
  { id: 'chrono-use', topic: 'pickups', text: 'CHRONO slows every rival for 6 seconds. Fire it on lap 3, when the pack is tightest.' },
  { id: 'magnet-use', topic: 'pickups', text: 'MAGNET refills boost while it lasts. Grab it before a drift section and chain the two.' },
  { id: 'slipstream', topic: 'drafting', text: 'Tuck behind a rival to gain top speed. The draft is free — the overtake is the price.' },
  { id: 'weather-watch', topic: 'weather', text: 'Watch the sky on lap 2. Half the circuits change weather mid-race, and grip changes with it.' },
  { id: 'rain-line', topic: 'weather', text: 'In the rain the dry line is off the racing line. Follow the dark asphalt, not the fast line.' },
  { id: 'fog-apex', topic: 'weather', text: 'In fog, brake for the corner you cannot see yet. The apex is where it was last lap.' },
  { id: 'ghost-delta', topic: 'ghost', text: 'The ghost delta is honest: negative means you are ahead of your own best lap. Chase the minus.' },
  { id: 'ghost-sectors', topic: 'ghost', text: 'Sector splits show where a lap was won. Fix the worst sector first — the rest follows.' },
  { id: 'ghost-par', topic: 'ghost', text: 'Par is the circuit talking. Beat it once for gold, three times in a row for a perfect session.' },
  { id: 'start-p8', topic: 'racecraft', text: 'You start P8 every race. The first lap is about surviving the pack, not winning it.' },
  { id: 'overtake-inside', topic: 'racecraft', text: 'The inside line is a negotiation. Show the nose early and the rival gives you room.' },
  { id: 'wall-cost', topic: 'racecraft', text: 'A wall touch costs speed and the clean-lap bonus. The wall is never the fast way round.' },
  { id: 'upgrade-first', topic: 'garage', text: 'First garage buy: BOOST TANK. More boost means more of everything else, sooner.' },
  { id: 'upgrade-brakes', topic: 'garage', text: 'CARBON BRAKES pay on hairpin circuits. If you keep overshooting, buy brakes before power.' },
  { id: 'upgrade-suspension', topic: 'garage', text: 'ACTIVE SUSPENSION pays off-track. Run wide without the runoff eating your speed.' },
  { id: 'champ-points', topic: 'championship', text: 'Championship points pay to 8th. A safe P4 beats a crashed P1 attempt across three rounds.' },
  { id: 'rival-pick', topic: 'rivalry', text: 'Pick your season rival on the ROSTER screen. Beating them is its own feat — and its own grudge.' },
];

// One tip per circuit, for the picker: the line that fits the place.
export const CIRCUIT_TIPS = {
  'neon-bay': 'Neon Bay rewards commitment: the sweepers are wide, the harbour straight is the slipstream zone.',
  'harbor-serpent': 'The Serpent punishes late braking in the rain. Brake at the container gates, not at the corner.',
  'volcano-ridge': 'The Ridge hairpin is the whole race. Brake at the ember gate or meet the wall.',
  'crystal-docks': 'Fog eats sightlines on the Docks. Memorise the braking points — you cannot see them twice.',
  'solar-dunes': 'The Dunes reward long, lazy drifts. Slide early, straighten late, let the sand carry you.',
  'glacier-pass': 'Black ice hides under the aurora on the Pass. Lift early, trust the grip you cannot see.',
  'marina-lights': 'Wet neon lies about braking points on the Marina. Brake for the reflections, not the lights.',
  'summit-switchback': 'Six hairpins up the Summit. The gale shoves the car on the ridge — hold the line and wait for it to drop.',
};

export function tipById(id) {
  return TIPS.find((t) => t.id === id) || null;
}

export function tipsByTopic(topic) {
  return TIPS.filter((t) => t.topic === topic);
}

// The circuit's own tip when it has one, else the general pool's tip for
// the same day. The picker shows this under the START button.
export function tipForCircuit(circuitId, date = new Date()) {
  const own = CIRCUIT_TIPS[circuitId];
  if (own) return own;
  return tipOfDay(date).text;
}

// One tip per calendar day, seeded by the date so the tip is stable all
// day and different tomorrow. No randomness at runtime, no storage.
export function tipOfDay(date = new Date()) {
  const seed = date.getFullYear() * 372 + (date.getMonth() + 1) * 31 + date.getDate();
  return TIPS[seed % TIPS.length];
}

// How many tips exist, for the records screen's footer line.
export function tipCount() {
  return TIPS.length;
}
