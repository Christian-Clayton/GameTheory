import { describe, expect, it } from 'vitest';
import { SCENARIOS } from '../engine/payoffs';
import { createInitialState, currentMover, gameReducer } from './gameReducer';

function setup(target = 5) {
  const config = {
    scenarioId: 'prisoners-dilemma',
    size: 2,
    seed: 1,
    mode: 'human-vs-human',
    difficulty: 'easy',
    target,
    llmConfig: null,
  };
  const matrix = SCENARIOS['prisoners-dilemma'].build(2, 1);
  const labels = SCENARIOS['prisoners-dilemma'].strategyLabels(2);
  return createInitialState(config, matrix, labels);
}

describe('gameReducer', () => {
  it('row moves first by default', () => {
    const state = setup();
    expect(currentMover(state)).toBe('row');
  });

  it('locks in a hidden row pick without revealing, then lets col move', () => {
    let state = setup();
    state = gameReducer(state, { type: 'PICK_ROW', index: 1 });
    expect(state.rowPick).toBe(1);
    expect(state.colPick).toBeNull();
    expect(currentMover(state)).toBe('col');
  });

  it('reveals and scores once both picks are in', () => {
    let state = setup();
    state = gameReducer(state, { type: 'PICK_ROW', index: 0 });
    state = gameReducer(state, { type: 'PICK_COL', index: 0 });
    expect(state.scoreRow).toBe(3);
    expect(state.scoreCol).toBe(3);
    expect(state.history).toHaveLength(1);
  });

  it('ignores a second pick attempt from the same player in one round', () => {
    let state = setup();
    state = gameReducer(state, { type: 'PICK_ROW', index: 0 });
    const again = gameReducer(state, { type: 'PICK_ROW', index: 1 });
    expect(again).toBe(state); // unchanged reference: action was rejected
  });

  it('alternates first mover and clears picks on NEXT_ROUND', () => {
    let state = setup();
    state = gameReducer(state, { type: 'PICK_ROW', index: 0 });
    state = gameReducer(state, { type: 'PICK_COL', index: 0 });
    state = gameReducer(state, { type: 'NEXT_ROUND' });
    expect(state.firstMover).toBe('col');
    expect(state.rowPick).toBeNull();
    expect(state.round).toBe(2);
  });

  it('declares a winner once target score is reached with a clear lead', () => {
    let state = setup(3); // Cooperate/Cooperate = [3,3] reaches target in one round but it's a tie
    state = gameReducer(state, { type: 'PICK_ROW', index: 0 });
    state = gameReducer(state, { type: 'PICK_COL', index: 0 });
    expect(state.finished).toBe(false); // tie at target, no clear winner yet

    state = gameReducer(state, { type: 'NEXT_ROUND' });
    state = gameReducer(state, { type: 'PICK_COL', index: 0 }); // col moves first now
    state = gameReducer(state, { type: 'PICK_ROW', index: 1 }); // row defects: [5, 0]
    expect(state.finished).toBe(true);
    expect(state.winner).toBe('row');
  });
});
