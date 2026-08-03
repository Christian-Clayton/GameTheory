/**
 * @typedef {object} GameConfig
 * @property {string} scenarioId
 * @property {number} size
 * @property {number} seed
 * @property {'human-vs-human'|'human-vs-computer'|'human-vs-ai'} mode
 * @property {'easy'|'medium'|'hard'} difficulty
 * @property {number} target
 * @property {{provider: string, apiKey: string, model: string, baseUrl?: string}|null} llmConfig
 */

export function createInitialState(config, matrix, strategyLabels) {
  return {
    config,
    matrix,
    strategyLabels,
    scoreRow: 0,
    scoreCol: 0,
    round: 1,
    firstMover: 'row',
    rowPick: null,
    colPick: null,
    history: [],
    finished: false,
    winner: null,
    pendingAi: false,
    error: null,
  };
}

/** Whoever hasn't locked in a hidden pick yet for this round; the first mover picks blind, the second sees nothing either. */
export function currentMover(state) {
  const firstPickDone = state.firstMover === 'row' ? state.rowPick !== null : state.colPick !== null;
  if (!firstPickDone) return state.firstMover;
  return state.firstMover === 'row' ? 'col' : 'row';
}

function maybeReveal(state) {
  if (state.rowPick === null || state.colPick === null) return state;
  const [rowPayoff, colPayoff] = state.matrix[state.rowPick][state.colPick];
  const scoreRow = state.scoreRow + rowPayoff;
  const scoreCol = state.scoreCol + colPayoff;
  const history = [
    ...state.history,
    { round: state.round, row: state.rowPick, col: state.colPick, rowPayoff, colPayoff },
  ];

  let finished = false;
  let winner = null;
  if (scoreRow >= state.config.target && scoreRow > scoreCol) {
    finished = true;
    winner = 'row';
  } else if (scoreCol >= state.config.target && scoreCol > scoreRow) {
    finished = true;
    winner = 'col';
  }

  return { ...state, scoreRow, scoreCol, history, finished, winner };
}

export function gameReducer(state, action) {
  switch (action.type) {
    case 'RESET':
      return createInitialState(action.config, action.matrix, action.strategyLabels);

    case 'AI_PENDING':
      return { ...state, pendingAi: true, error: null };

    case 'AI_ERROR':
      return { ...state, pendingAi: false, error: action.message };

    case 'PICK_ROW': {
      if (state.finished || state.rowPick !== null || currentMover(state) !== 'row') return state;
      return maybeReveal({ ...state, rowPick: action.index, pendingAi: false, error: null });
    }

    case 'PICK_COL': {
      if (state.finished || state.colPick !== null || currentMover(state) !== 'col') return state;
      return maybeReveal({ ...state, colPick: action.index, pendingAi: false, error: null });
    }

    case 'NEXT_ROUND': {
      if (state.finished) return state;
      return {
        ...state,
        round: state.round + 1,
        firstMover: state.firstMover === 'row' ? 'col' : 'row',
        rowPick: null,
        colPick: null,
        pendingAi: false,
        error: null,
      };
    }

    default:
      return state;
  }
}
