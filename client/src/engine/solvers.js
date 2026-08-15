export function randomStrategyIndex(size, rng = Math.random) {
  return Math.floor(rng() * size);
}

/** Pure best response to a single observed opponent move. */
export function bestResponseIndex(matrix, player, opponentMove) {
  const size = player === 'row' ? matrix.length : matrix[0].length;
  let best = 0;
  let bestVal = -Infinity;
  for (let i = 0; i < size; i++) {
    const payoff = player === 'row' ? matrix[i][opponentMove][0] : matrix[opponentMove][i][1];
    if (payoff > bestVal) {
      bestVal = payoff;
      best = i;
    }
  }
  return best;
}

function normalize(counts) {
  const total = counts.reduce((a, b) => a + b, 0);
  return counts.map((c) => c / total);
}

/** Laplace-smoothed empirical distribution of an opponent's past moves. */
export function empiricalDistribution(history, size, smoothing = 1) {
  const counts = new Array(size).fill(smoothing);
  for (const move of history) counts[move] += 1;
  return normalize(counts);
}

/** Expected payoff for each of `player`'s strategies if the opponent plays mixed strategy `dist`. */
export function expectedPayoffs(matrix, player, dist) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  if (player === 'row') {
    return Array.from({ length: rows }, (_, r) =>
      dist.reduce((sum, p, c) => sum + p * matrix[r][c][0], 0)
    );
  }
  return Array.from({ length: cols }, (_, c) =>
    dist.reduce((sum, p, r) => sum + p * matrix[r][c][1], 0)
  );
}

export function bestResponseToDistribution(matrix, player, dist) {
  const payoffs = expectedPayoffs(matrix, player, dist);
  let best = 0;
  for (let i = 1; i < payoffs.length; i++) {
    if (payoffs[i] > payoffs[best]) best = i;
  }
  return best;
}

/**
 * Approximates a Nash-equilibrium mixed strategy via fictitious play: both players
 * repeatedly best-respond to the empirical distribution of the other's past play.
 * Converges to the true Nash equilibrium for zero-sum games (Robinson, 1951); for
 * general-sum games it converges to a Nash equilibrium if the process converges at all,
 * so it is used here as a principled heuristic rather than an exact guarantee.
 */
export function fictitiousPlayMixedStrategy(matrix, player, iterations = 3000) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const rowCounts = new Array(rows).fill(1);
  const colCounts = new Array(cols).fill(1);
  for (let t = 0; t < iterations; t++) {
    const rowDist = normalize(rowCounts);
    const colDist = normalize(colCounts);
    const rowMove = bestResponseToDistribution(matrix, 'row', colDist);
    const colMove = bestResponseToDistribution(matrix, 'col', rowDist);
    rowCounts[rowMove] += 1;
    colCounts[colMove] += 1;
  }
  return normalize(player === 'row' ? rowCounts : colCounts);
}

export function sampleFromDistribution(dist, rng = Math.random) {
  const r = rng();
  let cumulative = 0;
  for (let i = 0; i < dist.length; i++) {
    cumulative += dist[i];
    if (r <= cumulative) return i;
  }
  return dist.length - 1;
}

function getPayoff(matrix, player, strategy, opponentMove) {
  return player === 'row' ? matrix[strategy][opponentMove][0] : matrix[opponentMove][strategy][1];
}

function getOpponentSize(matrix, player) {
  return player === 'row' ? matrix[0].length : matrix.length;
}

function getPlayerSize(matrix, player) {
  return player === 'row' ? matrix.length : matrix[0].length;
}

/**
 * Returns true if `strategy` is strictly dominant for `player`.
 * A strategy is strictly dominant if it yields a strictly higher payoff than every
 * other strategy for every opponent move.
 */
function isStrictlyDominant(matrix, player, strategy) {
  const size = getPlayerSize(matrix, player);
  const opponentSize = getOpponentSize(matrix, player);
  for (let i = 0; i < size; i++) {
    if (i === strategy) continue;
    for (let opp = 0; opp < opponentSize; opp++) {
      if (getPayoff(matrix, player, strategy, opp) <= getPayoff(matrix, player, i, opp)) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Returns true if `strategy` is weakly dominant for `player`.
 * A strategy is weakly dominant if it is never worse than any other strategy and is
 * strictly better in at least one case.
 */
function isWeaklyDominant(matrix, player, strategy) {
  const size = getPlayerSize(matrix, player);
  const opponentSize = getOpponentSize(matrix, player);
  for (let i = 0; i < size; i++) {
    if (i === strategy) continue;
    let allGreaterOrEqual = true;
    let someGreater = false;
    for (let opp = 0; opp < opponentSize; opp++) {
      const sPay = getPayoff(matrix, player, strategy, opp);
      const iPay = getPayoff(matrix, player, i, opp);
      if (sPay < iPay) {
        allGreaterOrEqual = false;
        break;
      }
      if (sPay > iPay) someGreater = true;
    }
    if (!allGreaterOrEqual || !someGreater) return false;
  }
  return true;
}

/**
 * Returns true if `player` has any strictly dominant strategy.
 */
export function hasStrictlyDominantStrategy(matrix, player) {
  const size = getPlayerSize(matrix, player);
  for (let i = 0; i < size; i++) {
    if (isStrictlyDominant(matrix, player, i)) return true;
  }
  return false;
}

/**
 * Returns true if `player` has any weakly dominant strategy.
 */
export function hasWeaklyDominantStrategy(matrix, player) {
  const size = getPlayerSize(matrix, player);
  for (let i = 0; i < size; i++) {
    if (isWeaklyDominant(matrix, player, i)) return true;
  }
  return false;
}

/**
 * Returns true if either player has a dominant strategy (strict or weak).
 * Such matrices are degenerate: one choice always wins, removing meaningful decisions.
 */
export function isDegenerateMatrix(matrix) {
  return (
    hasStrictlyDominantStrategy(matrix, 'row') ||
    hasStrictlyDominantStrategy(matrix, 'col') ||
    hasWeaklyDominantStrategy(matrix, 'row') ||
    hasWeaklyDominantStrategy(matrix, 'col')
  );
}
