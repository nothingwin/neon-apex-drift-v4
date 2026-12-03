// NEON APEX DRIFT v4 — sim/feats.js
// Feat checks. `liveCheck` runs every frame during a race for the feats
// that can unlock mid-race (drift king, speed demon, nitro junkie,
// overtake artist, perfect start, combo x8) and toasts them the moment they
// pop. `resultFeats` runs once at the finish, and `careerFeats` runs on
// vault totals after the vault is updated. Each returns feats to unlock;
// the caller owns the vault write and the toast.

import { FEATS, featById } from '../content/feats.js';

export function liveCheck(race, vault, onUnlock) {
  const p = race.player;
  if (!p || race.over) return;
  const unlocked = [];
  const test = (id, ok) => {
    if (ok && !vault.feats[id] && !race.featsLive[id]) {
      race.featsLive[id] = true;
      unlocked.push(featById(id));
    }
  };
  test('drift-king', p.driftScore >= 5000);
  test('speed-demon', p.maxSpeed >= 700);
  test('nitro-junkie', p.boostUses >= 10);
  test('overtake-artist', p.overtakes >= 10);
  test('perfect-start', race.raceTime <= 10 && race.raceTime > 0 && p.position <= 5 && p.gridPos === 8);
  test('combo-8', p.combo >= 8);
  for (const f of unlocked) {
    vault.feats[f.id] = true;
    if (onUnlock) onUnlock(f);
  }
}

export function resultFeats(result) {
  const out = [];
  const test = (id, ok) => { if (ok) out.push(featById(id)); };
  test('first-win', result.position === 1);
  test('last-to-first', result.position === 1 && result.gridPos === 8);
  test('clean-sheet', result.position === 1 && result.wallTouches === 0);
  test('rain-master', result.position === 1 && result.circuitId === 'harbor-serpent');
  test('golden-lap', result.bestLap != null && result.par != null && result.bestLap < result.par);
  test('photo-finish', result.position === 1 && result.winMargin != null && result.winMargin < 0.5);
  // v4: win after the weather shifted mid-race; beat the season rival.
  test('storm-rider', result.position === 1 && result.shifted === true);
  test('rival-down', result.champ === true && result.beatRival === true);
  return out;
}

export function careerFeats(vault, champ) {
  const out = [];
  const test = (id, ok) => { if (ok && !vault.feats[id]) out.push(featById(id)); };
  test('hat-trick', champ && champ.roundWins >= 3);
  test('triple-crown', champ && champ.roundWins >= 3 && champ.roundsPlayed >= 3 && champ.champion);
  test('champion', champ && champ.champion);
  test('podium-streak', vault.podiums >= 5);
  // v4: a maxed garage line; a win on every circuit in the career.
  test('maxed-out', vault.upgrades && Object.values(vault.upgrades).some((l) => l >= 3));
  test('grand-tour', vault.circuitWins && Object.keys(vault.circuitWins).length >= 6);
  return out;
}

export function allFeats() {
  return FEATS;
}
