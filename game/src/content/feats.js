// NEON APEX DRIFT v4 — content/feats.js
// Twenty-six feats (achievements). Each has an id, a name, a description and a
// `when` tag the race module uses to decide when to test it: 'race' runs
// live during a race, 'result' runs once at the finish, 'career' runs on
// vault totals. The check functions live in sim/feats.js.

export const FEATS = [
  { id: 'first-win', name: 'FIRST WIN', desc: 'Win any race.', when: 'result' },
  { id: 'hat-trick', name: 'HAT TRICK', desc: 'Win 3 races in one championship.', when: 'career' },
  { id: 'drift-king', name: 'DRIFT KING', desc: 'Score 5,000 drift points in one race.', when: 'race' },
  { id: 'speed-demon', name: 'SPEED DEMON', desc: 'Touch 700 px/s on track.', when: 'race' },
  { id: 'last-to-first', name: 'LAST TO FIRST', desc: 'Win after starting P8 on the grid.', when: 'result' },
  { id: 'clean-sheet', name: 'CLEAN SHEET', desc: 'Win a race without touching a wall.', when: 'result' },
  { id: 'rain-master', name: 'RAIN MASTER', desc: 'Win on Harbor Serpent in the rain.', when: 'result' },
  { id: 'triple-crown', name: 'TRIPLE CROWN', desc: 'Win all 3 rounds of a championship.', when: 'career' },
  { id: 'nitro-junkie', name: 'NITRO JUNKIE', desc: 'Spend boost 10 times in one race.', when: 'race' },
  { id: 'overtake-artist', name: 'OVERTAKE ARTIST', desc: 'Make 10 overtakes in one race.', when: 'race' },
  { id: 'golden-lap', name: 'GOLDEN LAP', desc: 'Beat the circuit par lap time.', when: 'result' },
  { id: 'champion', name: 'CHAMPION', desc: 'Win a championship.', when: 'career' },
  { id: 'perfect-start', name: 'PERFECT START', desc: 'Gain 3 places in the first 10 seconds.', when: 'race' },
  { id: 'combo-8', name: 'COMBO x8', desc: 'Reach a x8 score combo.', when: 'race' },
  { id: 'photo-finish', name: 'PHOTO FINISH', desc: 'Win by less than 0.5 seconds.', when: 'result' },
  { id: 'podium-streak', name: 'PODIUM STREAK', desc: 'Finish on the podium 5 times in your career.', when: 'career' },
  // --- v4 feats ------------------------------------------------------------
  { id: 'storm-rider', name: 'STORM RIDER', desc: 'Win a race after the weather shifts mid-race.', when: 'result' },
  { id: 'rival-down', name: 'RIVAL DOWN', desc: 'Finish ahead of your season rival in a championship round.', when: 'result' },
  { id: 'maxed-out', name: 'MAXED OUT', desc: 'Max any garage upgrade line to level 3.', when: 'career' },
  { id: 'grand-tour', name: 'GRAND TOUR', desc: 'Win on all 6 circuits in your career.', when: 'career' },
  // --- time-trial + new-circuit + new-pickup feats -------------------------
  { id: 'tt-gold', name: 'TIME TRIAL GOLD', desc: 'Beat a circuit par lap in Time Trial.', when: 'result' },
  { id: 'tt-perfect', name: 'PERFECT SESSION', desc: 'All 3 Time Trial laps under par on one circuit.', when: 'result' },
  { id: 'marina-master', name: 'MARINA MASTER', desc: 'Win on Marina Lights in the drizzle.', when: 'result' },
  { id: 'summit-king', name: 'SUMMIT KING', desc: 'Win on Summit Switchback in the gale.', when: 'result' },
  { id: 'pickup-collector', name: 'PICKUP COLLECTOR', desc: 'Grab 8 pickups in one race.', when: 'race' },
  { id: 'ghost-run', name: 'GHOST RUN', desc: 'Use a GHOST pickup and gain 2 places while it lasts.', when: 'race' },
];

export function featById(id) {
  return FEATS.find((f) => f.id === id);
}
