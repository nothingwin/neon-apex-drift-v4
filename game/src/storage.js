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
    // Time trial: best lap and best 3-lap total per circuit, plus the
    // session log the records screen reads for season history.
    ttBest: {}, // circuitId -> best lap seconds in time trial
    ttTotal: {}, // circuitId -> best 3-lap total seconds in time trial
    ttSessions: 0,
    ttGold: {}, // circuitId -> true when a TT lap has beaten par
    ttSectors: {}, // circuitId -> {sectorMark -> best split delta}
    pickupUses: {}, // pickupId -> career grabs
    history: [], // last 20 finishes: {circuitId, position, bestLap, tt}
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
  // Career pickup counts, for the collector feats and the records screen.
  if (result.pickupUses) {
    const log = result.pickupLog || [];
    for (const t of log) vault.pickupUses[t] = (vault.pickupUses[t] || 0) + 1;
  }
  // Season history: the last 20 finishes, newest first, for records.
  vault.history = vault.history || [];
  vault.history.unshift({
    circuitId: result.circuitId,
    position: result.position,
    bestLap: result.bestLap || null,
    tt: !!result.ttMode,
    raceTime: result.raceTime || null,
    when: Date.now(),
  });
  if (vault.history.length > 20) vault.history.length = 20;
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

// Record a finished time-trial session into the vault. A time-trial lap
// also counts toward the circuit best lap (it is still a lap of the same
// circuit), and a sub-par lap marks the circuit TT-gold. Returns an object
// describing what improved, so the time-trial screen can celebrate it.
export function recordTimeTrial(vault, result) {
  vault.ttSessions = (vault.ttSessions || 0) + 1;
  const id = result.circuitId;
  const improved = { lap: false, total: false, gold: false };
  if (result.bestLap != null) {
    if (!vault.ttBest[id] || result.bestLap < vault.ttBest[id]) {
      vault.ttBest[id] = result.bestLap;
      improved.lap = true;
    }
    if (!vault.bestLap[id] || result.bestLap < vault.bestLap[id]) {
      vault.bestLap[id] = result.bestLap;
    }
    if (result.par != null && result.bestLap < result.par && !vault.ttGold[id]) {
      vault.ttGold[id] = true;
      improved.gold = true;
    }
  }
  const total = (result.lapTimes || []).reduce((s, t) => s + t, 0);
  if (result.lapTimes && result.lapTimes.length >= 3 && total > 0) {
    if (!vault.ttTotal[id] || total < vault.ttTotal[id]) {
      vault.ttTotal[id] = total;
      improved.total = true;
    }
  }
  saveVault(vault);
  return improved;
}

// The ghost a time-trial run chases: the stored best lap for the circuit,
// or null when the player has never set one. The timetrial module turns
// this single number into a live delta at every point of the lap.
export function ttGhostFor(vault, circuitId) {
  const best = vault.ttBest && vault.ttBest[circuitId];
  if (best != null) return { bestLap: best, source: 'time-trial' };
  const raceBest = vault.bestLap && vault.bestLap[circuitId];
  if (raceBest != null) return { bestLap: raceBest, source: 'race' };
  return null;
}

// Career totals for the records screen, in one place so the screen never
// recomputes them from the raw vault fields itself.
export function careerTotals(vault) {
  const wins = vault.wins || 0;
  const races = vault.races || 0;
  return {
    races,
    wins,
    podiums: vault.podiums || 0,
    championships: vault.championships || 0,
    winRate: races > 0 ? wins / races : 0,
    driftBest: vault.driftBest || 0,
    driftBank: vault.driftBank || 0,
    ttSessions: vault.ttSessions || 0,
    ttGoldCount: vault.ttGold ? Object.keys(vault.ttGold).length : 0,
    circuitsWon: vault.circuitWins ? Object.keys(vault.circuitWins).length : 0,
    feats: featCount(vault),
    rivalBeats: vault.rivalBeats || 0,
  };
}
