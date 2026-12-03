// NEON APEX DRIFT v4 — storage.js
// The vault: everything that persists between sessions in localStorage —
// best laps per circuit, championship wins, unlocked feats, career totals
// and the garage upgrades the player bought. All reads are defensive: a
// corrupt or missing save just yields a fresh vault.

const KEY = 'neon-apex-drift-v4-save';

export function freshVault() {
  return {
    version: 4,
    bestLap: {}, // circuitId -> seconds
    bestScore: {}, // circuitId -> score
    wins: 0,
    championships: 0,
    races: 0,
    podiums: 0,
    driftBest: 0, // best single-race drift score
    feats: {}, // featId -> true
    upgrades: {}, // upgradeId -> level 0..3
    driftBank: 0, // unspent drift points (garage currency)
    muted: false,
    // v4: season rivalry + grand-tour progress.
    rival: 'dante', // driver id of the season rival
    rivalBeats: 0, // championship rounds finished ahead of the rival
    circuitWins: {}, // circuitId -> wins (grand tour needs all 6)
  };
}

export function loadVault() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshVault();
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return freshVault();
    const v = freshVault();
    for (const k of Object.keys(v)) {
      if (data[k] !== undefined) v[k] = data[k];
    }
    return v;
  } catch {
    return freshVault();
  }
}

export function saveVault(vault) {
  try {
    localStorage.setItem(KEY, JSON.stringify(vault));
  } catch {
    // Storage full or blocked (private mode): the game still plays.
  }
}

// Record a finished race into the vault. Returns the list of feats that
// were newly unlocked by this race (empty when none).
export function recordRace(vault, result, checkFeats) {
  vault.races += 1;
  if (result.position === 1) {
    vault.wins += 1;
    // v4: grand-tour progress — one win per circuit.
    vault.circuitWins[result.circuitId] = (vault.circuitWins[result.circuitId] || 0) + 1;
  }
  if (result.position <= 3) vault.podiums += 1;
  // v4: rivalry — beating the season rival in a championship round.
  if (result.champ && result.beatRival) vault.rivalBeats += 1;
  if (result.bestLap && (!vault.bestLap[result.circuitId] || result.bestLap < vault.bestLap[result.circuitId])) {
    vault.bestLap[result.circuitId] = result.bestLap;
  }
  if (!vault.bestScore[result.circuitId] || result.score > vault.bestScore[result.circuitId]) {
    vault.bestScore[result.circuitId] = result.score;
  }
  if (result.driftScore > vault.driftBest) vault.driftBest = result.driftScore;
  vault.driftBank += result.driftEarned || 0;
  const newly = [];
  if (checkFeats) {
    for (const feat of checkFeats(vault, result)) {
      if (!vault.feats[feat.id]) {
        vault.feats[feat.id] = true;
        newly.push(feat);
      }
    }
  }
  saveVault(vault);
  return newly;
}

export function featCount(vault) {
  return Object.keys(vault.feats).length;
}
