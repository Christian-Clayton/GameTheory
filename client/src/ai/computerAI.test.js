import { describe, expect, it } from 'vitest';
import { SCENARIOS } from '../engine/payoffs';
import { chooseComputerMove } from './computerAI';

describe('chooseComputerMove', () => {
  it('easy difficulty ignores history and stays within bounds', () => {
    const matrix = SCENARIOS['cyclic-rps'].build(3, 1);
    const move = chooseComputerMove(matrix, 'col', 'easy', [0, 1, 2], () => 0.999);
    expect(move).toBe(2);
  });

  it("medium difficulty in Prisoner's Dilemma plays Tit-for-Tat", () => {
    const matrix = SCENARIOS['prisoners-dilemma'].build(2, 1);
    // Opponent's last move was Cooperate (0); mirror it.
    const move = chooseComputerMove(matrix, 'row', 'medium', [0, 0, 0], () => 0.5, 'prisoners-dilemma');
    expect(move).toBe(0);
  });

  it('medium difficulty in Prisoners Dilemma opens with cooperation', () => {
    const matrix = SCENARIOS['prisoners-dilemma'].build(2, 1);
    const move = chooseComputerMove(matrix, 'row', 'medium', [], () => 0.999, 'prisoners-dilemma');
    expect(move).toBe(0);
  });

  it('hard difficulty in Prisoners Dilemma punishes sustained defection', () => {
    const matrix = SCENARIOS['prisoners-dilemma'].build(2, 1);
    const history = [1, 1, 1]; // opponent defected the last three rounds
    const move = chooseComputerMove(matrix, 'row', 'hard', history, () => 0.1, 'prisoners-dilemma');
    expect(move).toBe(1); // defect in response
  });

  it('hard difficulty in Prisoners Dilemma reciprocates cooperation', () => {
    const matrix = SCENARIOS['prisoners-dilemma'].build(2, 1);
    const history = [0, 0, 0]; // opponent cooperated the last three rounds
    const move = chooseComputerMove(matrix, 'row', 'hard', history, () => 0.1, 'prisoners-dilemma');
    expect(move).toBe(0); // reciprocate
  });

  it('hard difficulty returns an in-range move before enough history accumulates', () => {
    const matrix = SCENARIOS['cyclic-rps'].build(3, 1);
    const move = chooseComputerMove(matrix, 'col', 'hard', [0], () => 0.5);
    expect(move).toBeGreaterThanOrEqual(0);
    expect(move).toBeLessThan(3);
  });

  it('medium difficulty mirrors a graduated PD move', () => {
    const matrix = SCENARIOS['prisoners-dilemma'].build(4, 1);
    // Opponent's last move was the most cooperative option; mirror it.
    const move = chooseComputerMove(matrix, 'row', 'medium', [0], () => 0.5, 'prisoners-dilemma');
    expect(move).toBe(0);
  });

  it('hard difficulty in graduated PD responds within the larger strategy set', () => {
    const matrix = SCENARIOS['prisoners-dilemma'].build(4, 1);
    const move = chooseComputerMove(matrix, 'row', 'hard', [3, 3, 3], () => 0.5, 'prisoners-dilemma');
    expect(move).toBeGreaterThanOrEqual(0);
    expect(move).toBeLessThan(4);
  });
});
