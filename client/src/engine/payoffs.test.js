import { describe, expect, it } from 'vitest';
import { SCENARIOS, listScenarios, createRng } from './payoffs';
import { isDegenerateMatrix } from './solvers';

describe('payoffs', () => {
  it('lists all five scenarios', () => {
    expect(listScenarios()).toHaveLength(5);
  });

  it("builds a valid 2x2 Prisoner's Dilemma matrix", () => {
    const matrix = SCENARIOS['prisoners-dilemma'].build(2, 1);
    expect(matrix).toHaveLength(2);
    expect(matrix[1][1]).toEqual([1, 1]); // mutual defection
    expect(matrix[0][0]).toEqual([3, 3]); // mutual cooperation
  });

  it('builds cyclic matrices where every strategy beats exactly half the others', () => {
    const matrix = SCENARIOS['cyclic-rps'].build(5, 1);
    for (let i = 0; i < 5; i++) {
      let wins = 0;
      let losses = 0;
      for (let j = 0; j < 5; j++) {
        if (i === j) continue;
        if (matrix[i][j][0] > 0) wins++;
        else losses++;
      }
      expect(wins).toBe(2);
      expect(losses).toBe(2);
    }
  });

  it('rejects even sizes for the cyclic scenario', () => {
    expect(() => SCENARIOS['cyclic-rps'].build(4, 1)).toThrow();
  });

  it('random matrix generation is deterministic for a given seed', () => {
    const a = SCENARIOS['random-matrix'].build(4, 42);
    const b = SCENARIOS['random-matrix'].build(4, 42);
    expect(a).toEqual(b);
  });

  it('random matrix generation differs across seeds', () => {
    const a = SCENARIOS['random-matrix'].build(4, 1);
    const b = SCENARIOS['random-matrix'].build(4, 2);
    expect(a).not.toEqual(b);
  });

  it('createRng produces reproducible sequences', () => {
    const rng1 = createRng(7);
    const rng2 = createRng(7);
    const seq1 = [rng1(), rng1(), rng1()];
    const seq2 = [rng2(), rng2(), rng2()];
    expect(seq1).toEqual(seq2);
  });

  it('never generates a degenerate random matrix', () => {
    for (let size = 2; size <= 6; size++) {
      for (let seed = 0; seed < 30; seed++) {
        const matrix = SCENARIOS['random-matrix'].build(size, seed);
        expect(isDegenerateMatrix(matrix)).toBe(false);
      }
    }
  });

  it('allows classic scenarios from 2x2 up to 4x4', () => {
    for (const id of ['prisoners-dilemma', 'stag-hunt', 'chicken']) {
      expect(SCENARIOS[id].allowedSizes).toEqual([2, 3, 4]);
    }
  });

  it('builds non-degenerate cyclic scenarios for all allowed sizes', () => {
    for (const size of [3, 5, 7]) {
      const matrix = SCENARIOS['cyclic-rps'].build(size, 1);
      expect(isDegenerateMatrix(matrix)).toBe(false);
    }
  });
});
