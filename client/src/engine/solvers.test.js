import { describe, expect, it } from 'vitest';
import { SCENARIOS } from './payoffs';
import {
  bestResponseIndex,
  bestResponseToDistribution,
  empiricalDistribution,
  expectedPayoffs,
  fictitiousPlayMixedStrategy,
  randomStrategyIndex,
  sampleFromDistribution,
} from './solvers';

describe('solvers', () => {
  it('randomStrategyIndex stays within bounds', () => {
    for (let i = 0; i < 50; i++) {
      const idx = randomStrategyIndex(4);
      expect(idx).toBeGreaterThanOrEqual(0);
      expect(idx).toBeLessThan(4);
    }
  });

  it("bestResponseIndex finds Defect against Cooperate in Prisoner's Dilemma", () => {
    const matrix = SCENARIOS['prisoners-dilemma'].build(2, 1);
    // Row player's best response when column plays "Cooperate" (index 0) is Defect (index 1): payoff 5 > 3.
    expect(bestResponseIndex(matrix, 'row', 0)).toBe(1);
  });

  it('empiricalDistribution sums to 1 and reflects observed frequency', () => {
    const dist = empiricalDistribution([0, 0, 1], 2, 0);
    expect(dist[0]).toBeCloseTo(2 / 3);
    expect(dist[1]).toBeCloseTo(1 / 3);
  });

  it('expectedPayoffs matches manual computation for a simple matrix', () => {
    const matrix = SCENARIOS['prisoners-dilemma'].build(2, 1);
    const payoffs = expectedPayoffs(matrix, 'row', [1, 0]); // opponent always cooperates
    expect(payoffs).toEqual([3, 5]);
  });

  it('bestResponseToDistribution picks the dominant strategy in the Dilemma regardless of belief', () => {
    const matrix = SCENARIOS['prisoners-dilemma'].build(2, 1);
    expect(bestResponseToDistribution(matrix, 'row', [1, 0])).toBe(1);
    expect(bestResponseToDistribution(matrix, 'row', [0, 1])).toBe(1);
    expect(bestResponseToDistribution(matrix, 'row', [0.5, 0.5])).toBe(1);
  });

  it("fictitious play converges to always-defect in the Prisoner's Dilemma", () => {
    const matrix = SCENARIOS['prisoners-dilemma'].build(2, 1);
    const dist = fictitiousPlayMixedStrategy(matrix, 'row', 500);
    expect(dist[1]).toBeGreaterThan(0.95);
  });

  it('fictitious play converges to a uniform mix in symmetric Rock-Paper-Scissors', () => {
    const matrix = SCENARIOS['cyclic-rps'].build(3, 1);
    const dist = fictitiousPlayMixedStrategy(matrix, 'row', 3000);
    dist.forEach((p) => expect(p).toBeGreaterThan(0.2));
    dist.forEach((p) => expect(p).toBeLessThan(0.45));
  });

  it('sampleFromDistribution respects a deterministic rng', () => {
    expect(sampleFromDistribution([0.2, 0.3, 0.5], () => 0.1)).toBe(0);
    expect(sampleFromDistribution([0.2, 0.3, 0.5], () => 0.4)).toBe(1);
    expect(sampleFromDistribution([0.2, 0.3, 0.5], () => 0.99)).toBe(2);
  });
});
