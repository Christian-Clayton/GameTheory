import { useState } from 'react';
import NavBar from './components/NavBar.jsx';
import Splash from './components/Splash.jsx';
import Learn from './components/Learn.jsx';
import SetupScreen from './components/SetupScreen.jsx';
import GameScreen from './components/GameScreen.jsx';
import { createGame } from './gameSetup';

export default function App() {
  const [view, setView] = useState('splash'); // 'splash' | 'learn' | 'setup' | 'game'
  const [config, setConfig] = useState(null);
  const [game, setGame] = useState(null);

  function handleStart(newConfig) {
    setConfig(newConfig);
    setGame(createGame(newConfig.scenarioId, newConfig.size, newConfig.seed));
    setView('game');
  }

  function handleExit() {
    setConfig(null);
    setGame(null);
    setView('setup');
  }

  function handleNavigate(target) {
    if (target === 'setup' && config && game) {
      setView('game');
      return;
    }
    setView(target);
  }

  return (
    <div className="wrap">
      <NavBar view={view} onNavigate={handleNavigate} />

      <main className="view">
        {view === 'splash' && <Splash onBegin={() => setView('setup')} onLearn={() => setView('learn')} />}
        {view === 'learn' && <Learn onBegin={() => setView('setup')} />}
        {view === 'setup' && <SetupScreen onStart={handleStart} />}
        {view === 'game' && config && game && (
          <GameScreen config={config} matrix={game.matrix} strategyLabels={game.strategyLabels} onExit={handleExit} />
        )}
      </main>
    </div>
  );
}
