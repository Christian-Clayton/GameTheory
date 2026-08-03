import { SCENARIOS } from './engine/payoffs';

/** Builds a fresh matrix + strategy labels for a scenario/size, and a sane default win target. */
export function createGame(scenarioId, size, seed) {
  const scenario = SCENARIOS[scenarioId];
  const matrix = scenario.build(size, seed);
  const strategyLabels = scenario.strategyLabels(size);
  return { matrix, strategyLabels };
}

export function defaultTargetFor(scenarioId) {
  switch (scenarioId) {
    case 'cyclic-rps':
      return 15;
    case 'random-matrix':
      return 20;
    default:
      return 12;
  }
}
