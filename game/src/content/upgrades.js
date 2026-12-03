// NEON APEX DRIFT v4 — content/upgrades.js
// The garage: eight upgrade lines, three levels each, bought between
// championship rounds with drift points earned by drifting and winning.
// Levels stack with the pickup effects; the physics module reads them.

export const UPGRADES = [
  {
    id: 'engine', stat: 'top', name: 'ENGINE',
    desc: '+4% top speed per level. The straight-line answer.',
    costs: [200, 450, 900],
  },
  {
    id: 'tires', stat: 'grip', name: 'TIRES',
    desc: '+4% grip per level. Later braking, earlier throttle.',
    costs: [200, 450, 900],
  },
  {
    id: 'tank', stat: 'tank', name: 'BOOST TANK',
    desc: '+15 boost capacity per level. Longer bursts, more often.',
    costs: [150, 350, 700],
  },
  {
    id: 'aero', stat: 'aero', name: 'AERO KIT',
    desc: '+4% cornering grip per level. Holds the line at full lean.',
    costs: [250, 500, 1000],
  },
  {
    id: 'drift', stat: 'drift', name: 'DRIFT KIT',
    desc: '+25% drift boost gain per level. Slides pay for speed.',
    costs: [150, 350, 700],
  },
  {
    id: 'nitro', stat: 'nitro', name: 'NITRO FLOW',
    desc: '+10% boost power per level. Harder kick when you spend it.',
    costs: [250, 500, 1000],
  },
  {
    id: 'brakes', stat: 'brakes', name: 'CARBON BRAKES',
    desc: '+6% braking grip per level. Later into every hairpin, earlier back on the power.',
    costs: [200, 450, 900],
  },
  {
    id: 'suspension', stat: 'suspension', name: 'ACTIVE SUSPENSION',
    desc: '+5% off-track grip per level. Grass, sand and runoff stop eating your speed.',
    costs: [250, 500, 1000],
  },
];

export const MAX_LEVEL = 3;

export function upgradeLevel(upgrades, id) {
  return (upgrades && upgrades[id]) || 0;
}

export function upgradeCost(line, level) {
  if (level >= MAX_LEVEL) return null;
  return line.costs[level];
}

export function canAfford(vault, line, level) {
  const cost = upgradeCost(line, level);
  return cost !== null && vault.driftBank >= cost;
}

// Bonus a stat gets from the bought levels. 'tank' returns flat capacity.
export function upgradeBonus(upgrades, stat) {
  if (!upgrades) return 0;
  const line = UPGRADES.find((u) => u.stat === stat);
  if (!line) return 0;
  const lvl = upgrades[line.id] || 0;
  if (stat === 'tank') return lvl * 15;
  if (stat === 'drift') return lvl * 0.25;
  if (stat === 'nitro') return lvl * 0.1;
  if (stat === 'brakes') return lvl * 0.06;
  if (stat === 'suspension') return lvl * 0.05;
  return lvl * 0.04;
}
