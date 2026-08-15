import {
  bestResponseIndex,
  bestResponseToDistribution,
  empiricalDistribution,
  fictitiousPlayMixedStrategy,
  randomStrategyIndex,
  sampleFromDistribution,
} from '../engine/solvers';

/**
 * Repeated-game strategy for the Prisoner's Dilemma family.
 * In the one-shot PD, high-defection strategies dominate. In the repeated version
 * played here, reciprocal strategies are both more interesting and closer to optimal.
 *
 * Strategy indices run from 0 (most cooperative) to size-1 (most defecting).
 */
function prisonersDilemmaMove(opponentHistory, difficulty, size, rng) {
  const maxDefect = size - 1;

  if (opponentHistory.length === 0) {
    // Medium opens nice to invite cooperation; Hard is slightly suspicious.
    if (difficulty === 'hard') {
      return rng() < 0.8 ? Math.min(1, maxDefect) : 0;
    }
    return 0;
  }

  const lastMove = opponentHistory[opponentHistory.length - 1];

  if (difficulty === 'medium') {
    // Graduated Tit-for-Tat: mirror the opponent's last cooperation level, with noise.
    if (rng() < 0.9) return lastMove;
    // Noise: nudge one step toward or away from cooperation.
    const delta = rng() < 0.5 ? -1 : 1;
    return Math.max(0, Math.min(maxDefect, lastMove + delta));
  }

  // Hard: adaptive Tit-for-Tat. Track recent trust and respond proportionally.
  const recent = opponentHistory.slice(-3);
  const avgDefection = recent.reduce((sum, m) => sum + m, 0) / recent.length;
  // Base response matches the opponent's recent cooperation level.
  let response = Math.round(avgDefection);
  if (avgDefection >= 0.66) {
    // Sustained defection — punish, but occasionally probe back toward cooperation.
    response = Math.min(maxDefect, response + 1);
    if (rng() < 0.1) response = Math.max(0, response - 1);
  } else if (avgDefection <= 0.33) {
    // Mostly cooperative — reciprocate, occasionally probe with mild defection.
    if (rng() < 0.05) response = Math.min(maxDefect, response + 1);
  } else {
    // Mixed — stay close to their level with some jitter.
    if (rng() < 0.5) response = Math.max(0, Math.min(maxDefect, response + (rng() < 0.5 ? -1 : 1)));
  }
  return response;
}

/**
 * Chooses the computer opponent's move for a given difficulty tier.
 * - easy: uniform random, no game-theoretic reasoning.
 * - medium: myopic pure best response to the opponent's single last move.
 * - hard: exploits any real pattern in the opponent's history (empirical best response),
 *   but falls back to an approximate Nash mixed strategy (via fictitious play) when there
 *   isn't enough history yet, and occasionally mixes it in afterward so it stays unpredictable.
 *
 * For the classic Prisoner's Dilemma we use repeated-game strategies instead, because the
 * one-shot dominant strategy (always defect) makes every round degenerate.
 */
export function chooseComputerMove(matrix, player, difficulty, opponentHistory, rng = Math.random, scenarioId = null) {
  const size = player === 'row' ? matrix.length : matrix[0].length;

  if (difficulty === 'easy') {
    return randomStrategyIndex(size, rng);
  }

  if (scenarioId === 'prisoners-dilemma') {
    return prisonersDilemmaMove(opponentHistory, difficulty, size, rng);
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
