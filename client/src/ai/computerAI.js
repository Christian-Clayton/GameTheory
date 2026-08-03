import {
  bestResponseIndex,
  bestResponseToDistribution,
  empiricalDistribution,
  fictitiousPlayMixedStrategy,
  randomStrategyIndex,
  sampleFromDistribution,
} from '../engine/solvers';

/**
 * Chooses the computer opponent's move for a given difficulty tier.
 * - easy: uniform random, no game-theoretic reasoning.
 * - medium: myopic pure best response to the opponent's single last move.
 * - hard: exploits any real pattern in the opponent's history (empirical best response),
 *   but falls back to an approximate Nash mixed strategy (via fictitious play) when there
 *   isn't enough history yet, and occasionally mixes it in afterward so it stays unpredictable.
 */
export function chooseComputerMove(matrix, player, difficulty, opponentHistory, rng = Math.random) {
  const size = player === 'row' ? matrix.length : matrix[0].length;

  if (difficulty === 'easy') {
    return randomStrategyIndex(size, rng);
  }

  if (difficulty === 'medium') {
    if (opponentHistory.length === 0) return randomStrategyIndex(size, rng);
    const lastOpponentMove = opponentHistory[opponentHistory.length - 1];
    return bestResponseIndex(matrix, player, lastOpponentMove);
  }

  const opponentSize = player === 'row' ? matrix[0].length : matrix.length;
  const nashMixed = fictitiousPlayMixedStrategy(matrix, player);
  if (opponentHistory.length < 3) {
    return sampleFromDistribution(nashMixed, rng);
  }
  const empirical = empiricalDistribution(opponentHistory, opponentSize);
  const exploitMove = bestResponseToDistribution(matrix, player, empirical);
  // Mostly exploit the observed pattern, but stay partly unpredictable so the human can't counter-exploit us.
  return rng() < 0.85 ? exploitMove : sampleFromDistribution(nashMixed, rng);
}
