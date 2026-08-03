import { describe, expect, it } from 'vitest';
import { SCENARIOS } from '../engine/payoffs';
import { chooseComputerMove } from './computerAI';

describe('chooseComputerMove', () => {
  it('easy difficulty ignores history and stays within bounds', () => {
    const matrix = SCENARIOS['cyclic-rps'].build(3, 1);
    const move = chooseComputerMove(matrix, 'col', 'easy', [0, 1, 2], () => 0.999);
    expect(move).toBe(2);
  });

  it("medium difficulty best-responds to the opponent's last move", () => {
    const matrix = SCENARIOS['prisoners-dilemma'].build(2, 1);
    // Opponent's last move was Cooperate (0); best response for row is Defect (1).
    const move = chooseComputerMove(matrix, 'row', 'medium', [0, 0, 0], () => 0.5);
    expect(move).toBe(1);
  });

  it('medium difficulty falls back to random with no history', () => {
    const matrix = SCENARIOS['prisoners-dilemma'].build(2, 1);
    const move = chooseComputerMove(matrix, 'row', 'medium', [], () => 0.999);
    expect(move).toBe(1); // Math.floor(0.999 * 2) === 1, still a valid in-range index
  });

  it('hard difficulty exploits a strong repeated pattern in the history', () => {
    const matrix = SCENARIOS['prisoners-dilemma'].build(2, 1);
    const history = new Array(10).fill(0); // opponent always cooperates
    // Force the "exploit" branch (rng < 0.85) rather than the Nash-mix fallback branch.
    const move = chooseComputerMove(matrix, 'row', 'hard', history, () => 0.1);
    expect(move).toBe(1); // Defect is the best response to a cooperator
  });

  it('hard difficulty returns an in-range move before enough history accumulates', () => {
    const matrix = SCENARIOS['cyclic-rps'].build(3, 1);
    const move = chooseComputerMove(matrix, 'col', 'hard', [0], () => 0.5);
    expect(move).toBeGreaterThanOrEqual(0);
    expect(move).toBeLessThan(3);
  });
});
