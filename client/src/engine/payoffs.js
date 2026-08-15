import { isDegenerateMatrix } from './solvers';

// Deterministic PRNG (mulberry32) so a given seed always reproduces the same matrix.
export function createRng(seed) {
  let s = seed | 0;
  return function rng() {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomInt(rng, min, max) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

// Arbitrary general-sum matrix — used to exercise the Nash/fictitious-play solver on unstructured games.
// Rejects degenerate matrices (those with a strictly dominant strategy) so every decision matters.
function buildRandomMatrix(size, seed) {
  const rng = createRng(seed);
  for (let attempt = 0; attempt < 100; attempt++) {
    const rows = [];
    for (let i = 0; i < size; i++) {
      const row = [];
      for (let j = 0; j < size; j++) {
        row.push([randomInt(rng, -6, 6), randomInt(rng, -6, 6)]);
      }
      rows.push(row);
    }
    if (!isDegenerateMatrix(rows)) return rows;
  }
  // Fallback: a cyclic sign matrix (zero-sum). Each strategy wins, loses, and draws
  // against different opponents in a shifted pattern, so no strategy can dominate.
  if (size === 2) {
    return [
      [[0, 0], [1, -1]],
      [[-1, 1], [0, 0]],
    ];
  }
  const rows = [];
  for (let i = 0; i < size; i++) {
    const row = [];
    for (let j = 0; j < size; j++) {
      const diff = (i - j + size) % size;
      const v = Math.sign(Math.sin((2 * Math.PI * diff) / size));
      row.push([v, -v]);
    }
    rows.push(row);
  }
  return rows;
}

function buildPrisonersDilemma() {
  return [
    [[3, 3], [0, 5]],
    [[5, 0], [1, 1]],
  ];
}

function buildStagHunt() {
  return [
    [[4, 4], [0, 3]],
    [[3, 0], [2, 2]],
  ];
}

function buildChicken() {
  return [
    [[3, 3], [1, 4]],
    [[4, 1], [0, 0]],
  ];
}

// Generalizes a 2-strategy game to N strategies by treating each strategy as an evenly spaced
// blend between the two original pure strategies, and evaluating the bilinear payoff of that
// blend against the original 2x2 matrix. Reduces to the exact original matrix when size === 2.
function buildGraduated(base2x2, size) {
  if (size === 2) return base2x2;
  const rows = [];
  for (let i = 0; i < size; i++) {
    const wi = i / (size - 1);
    const row = [];
    for (let j = 0; j < size; j++) {
      const wj = j / (size - 1);
      const blend = (k) =>
        (1 - wi) * (1 - wj) * base2x2[0][0][k] +
        (1 - wi) * wj * base2x2[0][1][k] +
        wi * (1 - wj) * base2x2[1][0][k] +
        wi * wj * base2x2[1][1][k];
      row.push([Math.round(blend(0)), Math.round(blend(1))]);
    }
    rows.push(row);
  }
  return rows;
}

// Interpolated labels for a graduated game: pure endpoints keep their original names, and any
// strategies in between are described relative to those endpoints ("Mostly Cooperate", etc).
function graduatedLabels([a, b], size) {
  if (size === 2) return [a, b];
  return Array.from({ length: size }, (_, i) => {
    const t = i / (size - 1);
    if (t === 0) return a;
    if (t === 1) return b;
    if (t < 0.5) return `Mostly ${a}`;
    if (t > 0.5) return `Mostly ${b}`;
    return 'Balanced';
  });
}

// Generalized cyclic-dominance game (Rock-Paper-Scissors for size 3, RPS-Lizard-Spock for size 5, etc).
// Strategy i beats strategy j whenever j is among the next (size-1)/2 strategies clockwise from i.
function buildCyclic(size, weight = 3) {
  if (size % 2 === 0 || size < 3) {
    throw new Error('Cyclic scenario requires an odd size of 3 or more.');
  }
  const half = (size - 1) / 2;
  const rows = [];
  for (let i = 0; i < size; i++) {
    const row = [];
    for (let j = 0; j < size; j++) {
      if (i === j) {
        row.push([0, 0]);
        continue;
      }
      const diff = (j - i + size) % size;
      const rowWins = diff <= half;
      row.push(rowWins ? [weight, -weight] : [-weight, weight]);
    }
    rows.push(row);
  }
  return rows;
}


const CLASSIC_2X2_LABELS = {
  'prisoners-dilemma': ['Cooperate', 'Defect'],
  'stag-hunt': ['Stag', 'Hare'],
  chicken: ['Swerve', 'Straight'],
};

const CYCLIC_LABELS = {
  3: ['Rock', 'Paper', 'Scissors'],
  5: ['Rock', 'Paper', 'Scissors', 'Lizard', 'Spock'],
  7: ['Rock', 'Paper', 'Scissors', 'Lizard', 'Spock', 'Wolf', 'Sponge'],
};

function genericLabels(size) {
  return Array.from({ length: size }, (_, i) => `Option ${i + 1}`);
}

export const SCENARIOS = {
  'prisoners-dilemma': {
    id: 'prisoners-dilemma',
    name: "Prisoner's Dilemma",
    description:
      'Mixed-motive dilemma: mutual cooperation beats mutual defection, but higher-defection strategies are individually tempting.',
    allowedSizes: [2, 3, 4],
    strategyLabels: (size) => graduatedLabels(CLASSIC_2X2_LABELS['prisoners-dilemma'], size),
    build: (size) => buildGraduated(buildPrisonersDilemma(), size),
  },
  'stag-hunt': {
    id: 'stag-hunt',
    name: 'Stag Hunt',
    description:
      'Coordination game with two pure equilibria: a risky high-payoff one (stag) and a safe one (hare).',
    allowedSizes: [2, 3, 4],
    strategyLabels: (size) => graduatedLabels(CLASSIC_2X2_LABELS['stag-hunt'], size),
    build: (size) => buildGraduated(buildStagHunt(), size),
  },
  chicken: {
    id: 'chicken',
    name: 'Chicken (Hawk-Dove)',
    description:
      'Anti-coordination game — best off doing the opposite of your opponent, worst if you both escalate.',
    allowedSizes: [2, 3, 4],
    strategyLabels: (size) => graduatedLabels(CLASSIC_2X2_LABELS.chicken, size),
    build: (size) => buildGraduated(buildChicken(), size),
  },
  'cyclic-rps': {
    id: 'cyclic-rps',
    name: 'Cyclic Dominance (Rock-Paper-Scissors family)',
    description: 'Generalized Rock-Paper-Scissors: every strategy beats exactly half the others and loses to the rest.',
    allowedSizes: [3, 5, 7],
    strategyLabels: (size) => CYCLIC_LABELS[size] ?? genericLabels(size),
    build: (size) => buildCyclic(size),
  },
  'random-matrix': {
    id: 'random-matrix',
    name: 'Custom Random Matrix',
    description: 'A freshly generated general-sum matrix of your chosen size — a good stress test for the Nash solver.',
    allowedSizes: [2, 3, 4, 5, 6],
    strategyLabels: (size) => genericLabels(size),
    build: (size, seed) => buildRandomMatrix(size, seed),
  },
};

export function listScenarios() {
  return Object.values(SCENARIOS);
}
