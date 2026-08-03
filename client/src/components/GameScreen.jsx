import { useEffect, useReducer, useRef } from 'react';
import { createInitialState, currentMover, gameReducer } from '../state/gameReducer';
import { SCENARIOS } from '../engine/payoffs';
import { chooseComputerMove } from '../ai/computerAI';
import { requestLlmMove } from '../ai/llmClient';
import GameBoard from './GameBoard';
import ScoreBoard from './ScoreBoard';
import GameLog from './GameLog';

const THINK_DELAY_MS = 450;

export default function GameScreen({ config, matrix, strategyLabels, onExit }) {
  const [state, dispatch] = useReducer(
    gameReducer,
    { config, matrix, strategyLabels },
    (init) => createInitialState(init.config, init.matrix, init.strategyLabels)
  );
  const aiInFlight = useRef(false);
  const mover = currentMover(state);
  const humanControlsCol = config.mode === 'human-vs-human';

  useEffect(() => {
    if (state.finished || humanControlsCol || mover !== 'col' || state.colPick !== null || aiInFlight.current) {
      return;
    }
    aiInFlight.current = true;
    dispatch({ type: 'AI_PENDING' });
    const opponentHistory = state.history.map((h) => h.row);

    const timer = setTimeout(async () => {
      if (config.mode === 'human-vs-computer') {
        const move = chooseComputerMove(state.matrix, 'col', config.difficulty, opponentHistory);
        dispatch({ type: 'PICK_COL', index: move });
        aiInFlight.current = false;
        return;
      }

      try {
        const { move } = await requestLlmMove({
          config: config.llmConfig,
          scenarioName: SCENARIOS[config.scenarioId].name,
          strategyLabels: state.strategyLabels,
          matrix: state.matrix,
          history: state.history,
          player: 'col',
        });
        dispatch({ type: 'PICK_COL', index: move });
      } catch (err) {
        // Graceful degradation: fall back to the strongest rule-based move so the round can still complete.
        const fallbackMove = chooseComputerMove(state.matrix, 'col', 'hard', opponentHistory);
        dispatch({ type: 'AI_ERROR', message: `LLM unavailable (${err.message}). Falling back to the game-theory bot for this round.` });
        dispatch({ type: 'PICK_COL', index: fallbackMove });
      } finally {
        aiInFlight.current = false;
      }
    }, THINK_DELAY_MS);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mover, state.colPick, state.finished]);

  const rowLabel = config.mode === 'human-vs-human' ? 'Player 1 (Rows)' : 'You (Rows)';
  const colLabel =
    config.mode === 'human-vs-human'
      ? 'Player 2 (Cols)'
      : config.mode === 'human-vs-computer'
        ? `Computer — ${config.difficulty}`
        : `AI — ${config.llmConfig.model}`;

  const revealed = state.rowPick !== null && state.colPick !== null;

  return (
    <div>
      <ScoreBoard rowLabel={rowLabel} colLabel={colLabel} scoreRow={state.scoreRow} scoreCol={state.scoreCol} mover={mover} finished={state.finished} />

      <div className="panel">
        <div className="turn-banner">
          <span className={`dot ${mover === 'row' ? 'p1' : 'p2'}`} />
          {state.finished ? (
            <span>Game over — {state.winner === 'row' ? rowLabel : colLabel} wins {state.scoreRow} : {state.scoreCol}.</span>
          ) : state.pendingAi ? (
            <span>{colLabel} is thinking…</span>
          ) : !revealed && state.rowPick === null && state.colPick === null ? (
            <span>Round {state.round}: {mover === 'row' ? rowLabel : colLabel} picks first (hidden).</span>
          ) : !revealed ? (
            <span>
              {mover === 'row' ? rowLabel : colLabel} to pick — opponent has locked in <span className="hidden-pick">??? HIDDEN ???</span>
            </span>
          ) : (
            <span>
              Revealed: {strategyLabels[state.rowPick]} vs {strategyLabels[state.colPick]}
            </span>
          )}
        </div>

        {state.error && <div className="error-banner">{state.error}</div>}

        <div className="axis-label">Columns: {colLabel} &nbsp;•&nbsp; Rows: {rowLabel}</div>
        <GameBoard
          matrix={state.matrix}
          strategyLabels={state.strategyLabels}
          rowPick={state.rowPick}
          colPick={state.colPick}
          finished={state.finished}
          humanControlsCol={humanControlsCol}
          mover={mover}
          onPickRow={(i) => dispatch({ type: 'PICK_ROW', index: i })}
          onPickCol={(i) => dispatch({ type: 'PICK_COL', index: i })}
        />

        <div className="controls">
          {revealed && !state.finished && (
            <button type="button" className="btn primary" onClick={() => dispatch({ type: 'NEXT_ROUND' })}>
              Next Round
            </button>
          )}
          <button type="button" className="btn" onClick={onExit}>
            {state.finished ? 'Play Again' : 'Back to Setup'}
          </button>
        </div>

        {state.finished && (
          <div className="winner">
            🏆 {state.winner === 'row' ? rowLabel : colLabel} wins! {state.scoreRow} : {state.scoreCol}
          </div>
        )}

        <h2 style={{ marginTop: 22 }}>Round Log</h2>
        <GameLog history={state.history} strategyLabels={state.strategyLabels} />
      </div>
    </div>
  );
}
