import { describe, expect, it } from 'vitest';
import { buildMovePrompt, parseMoveResponse } from './promptBuilder';

describe('buildMovePrompt', () => {
  it('includes strategy labels, the payoff matrix, and instructions to respond in JSON', () => {
    const prompt = buildMovePrompt({
      scenarioName: "Prisoner's Dilemma",
      strategyLabels: ['Cooperate', 'Defect'],
      matrix: [
        [[3, 3], [0, 5]],
        [[5, 0], [1, 1]],
      ],
      history: [],
      player: 'row',
    });
    expect(prompt).toContain('ROW player');
    expect(prompt).toContain('0:Cooperate');
    expect(prompt).toContain('vs Defect -> [0, 5]');
    expect(prompt).toContain('No rounds have been played yet.');
    expect(prompt).toContain('"move"');
  });

  it('lists prior rounds when history is present', () => {
    const prompt = buildMovePrompt({
      scenarioName: "Prisoner's Dilemma",
      strategyLabels: ['Cooperate', 'Defect'],
      matrix: [[[3, 3], [0, 5]], [[5, 0], [1, 1]]],
      history: [{ round: 1, row: 0, col: 1, rowPayoff: 0, colPayoff: 5 }],
      player: 'col',
    });
    expect(prompt).toContain('Round 1: row=Cooperate, col=Defect');
  });
});

describe('parseMoveResponse', () => {
  it('parses a well-formed JSON response', () => {
    const result = parseMoveResponse('{"move": 1, "rationale": "Defect dominates."}', 2);
    expect(result).toEqual({ move: 1, rationale: 'Defect dominates.' });
  });

  it('parses JSON embedded in extra prose', () => {
    const result = parseMoveResponse('Sure thing! {"move": 0} is my answer.', 2);
    expect(result?.move).toBe(0);
  });

  it('falls back to extracting a bare integer when JSON parsing fails', () => {
    const result = parseMoveResponse('I will choose option 2 for this round.', 3);
    expect(result?.move).toBe(2);
  });

  it('returns null when no valid in-range move can be found', () => {
    expect(parseMoveResponse('I refuse to answer.', 2)).toBeNull();
    expect(parseMoveResponse('{"move": 5}', 2)).toBeNull();
  });
});
