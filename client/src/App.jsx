import { useState } from 'react';
import SetupScreen from './components/SetupScreen.jsx';
import GameScreen from './components/GameScreen.jsx';
import { createGame } from './gameSetup';

export default function App() {
  const [config, setConfig] = useState(null);
  const [game, setGame] = useState(null);

  function handleStart(newConfig) {
    setConfig(newConfig);
    setGame(createGame(newConfig.scenarioId, newConfig.size, newConfig.seed));
  }

  function handleExit() {
    setConfig(null);
    setGame(null);
  }

  return (
    <div className="wrap">
      <header className="app-header">
        <div>
          <h1>Matrix <span>Duel</span> — Game Theory Lab</h1>
          <div className="sub">
            Classic matrix games, a tiered game-theoretic AI, local 2-player, and a bring-your-own-key LLM opponent.
          </div>
        </div>
      </header>

      {config && game ? (
        <GameScreen config={config} matrix={game.matrix} strategyLabels={game.strategyLabels} onExit={handleExit} />
      ) : (
        <SetupScreen onStart={handleStart} />
      )}
    </div>
  );
}
