import { useEffect, useState } from 'react';
import { listScenarios } from '../engine/payoffs';
import { defaultTargetFor } from '../gameSetup';

const MODES = [
  { id: 'human-vs-human', title: 'Human vs Human', desc: 'Two players share this device. Each pick stays hidden until both are locked in.' },
  { id: 'human-vs-computer', title: 'Human vs Computer', desc: 'Play against a rule-based bot with selectable Easy / Medium / Hard difficulty.' },
  { id: 'human-vs-ai', title: 'Human vs AI (bring your own key)', desc: 'Play against a real LLM. Plug in an OpenAI, Anthropic, or any OpenAI-compatible API key.' },
];

const STORAGE_KEY = 'gametheory.llmConfig';

export default function SetupScreen({ onStart }) {
  const scenarios = listScenarios();
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState(null);
  const [scenarioId, setScenarioId] = useState(scenarios[0].id);
  const [size, setSize] = useState(scenarios[0].allowedSizes[0]);
  const [difficulty, setDifficulty] = useState('medium');
  const [target, setTarget] = useState(defaultTargetFor(scenarios[0].id));
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [remember, setRemember] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setModel(parsed.model ?? '');
        setBaseUrl(parsed.baseUrl ?? '');
        setApiKey(parsed.apiKey ?? '');
        setRemember(true);
      } catch {
        // ignore malformed saved config
      }
    }
  }, []);

  const scenario = scenarios.find((s) => s.id === scenarioId);

  const steps =
    mode === 'human-vs-human'
      ? ['mode', 'scenario']
      : mode === 'human-vs-computer'
        ? ['mode', 'scenario', 'difficulty']
        : mode === 'human-vs-ai'
          ? ['mode', 'scenario', 'llm']
          : ['mode'];
  const stepId = steps[step] ?? 'mode';
  const isLastStep = step === steps.length - 1;

  function selectMode(id) {
    setMode(id);
    setStep(1);
  }

  function selectScenario(id) {
    const next = scenarios.find((s) => s.id === id);
    setScenarioId(id);
    setSize(next.allowedSizes[0]);
    setTarget(defaultTargetFor(id));
  }

  function goBack() {
    setStep((s) => Math.max(0, s - 1));
  }

  function goNext() {
    setStep((s) => Math.min(steps.length - 1, s + 1));
  }

  function handleStart() {
    const llmConfig =
      mode === 'human-vs-ai' ? { apiKey: apiKey.trim(), model: model.trim(), baseUrl: baseUrl.trim() } : null;

    if (mode === 'human-vs-ai') {
      if (remember) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(llmConfig));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }

    onStart({
      scenarioId,
      size,
      seed: Math.floor(Math.random() * 1_000_000),
      mode,
      difficulty,
      target: Number(target) || defaultTargetFor(scenarioId),
      llmConfig,
    });
  }

  const llmReady = mode !== 'human-vs-ai' || (apiKey.trim() && model.trim());

  return (
    <div>
      {step > 0 && (
        <button type="button" className="step-back" onClick={goBack}>
          <span aria-hidden="true">←</span> Back
        </button>
      )}

      {stepId === 'mode' && (
        <div className="panel fade-in" key="mode">
          <h2>1. Game mode</h2>
          <div className="option-grid">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`option-card${mode === m.id ? ' selected' : ''}`}
                onClick={() => selectMode(m.id)}
              >
                <strong>{m.title}</strong>
                <small>{m.desc}</small>
              </button>
            ))}
          </div>
        </div>
      )}

      {stepId === 'scenario' && (
        <div className="panel fade-in" key="scenario">
          <h2>2. Scenario</h2>
          <div className="option-grid">
            {scenarios.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`option-card${scenarioId === s.id ? ' selected' : ''}`}
                onClick={() => selectScenario(s.id)}
              >
                <strong>{s.name}</strong>
                <small>{s.description}</small>
              </button>
            ))}
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="size">Grid size</label>
              <select id="size" value={size} onChange={(e) => setSize(Number(e.target.value))}>
                {scenario.allowedSizes.map((n) => (
                  <option key={n} value={n}>
                    {n} x {n}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="target">First to</label>
              <input id="target" type="number" min={1} value={target} onChange={(e) => setTarget(e.target.value)} />
            </div>
          </div>

          <div className="controls">
            <button type="button" className="btn" onClick={isLastStep ? handleStart : goNext}>
              {isLastStep ? 'Start Game' : 'Continue'}
            </button>
          </div>
        </div>
      )}

      {stepId === 'difficulty' && (
        <div className="panel fade-in" key="difficulty">
          <h2>3. Difficulty</h2>
          <div className="option-grid">
            {['easy', 'medium', 'hard'].map((d) => (
              <button
                key={d}
                type="button"
                className={`option-card${difficulty === d ? ' selected' : ''}`}
                onClick={() => setDifficulty(d)}
              >
                <strong style={{ textTransform: 'capitalize' }}>{d}</strong>
                <small>
                  {d === 'easy' && 'Uniform random moves.'}
                  {d === 'medium' && "Best-responds to your last move."}
                  {d === 'hard' && 'Exploits patterns in your play, falls back to a Nash-equilibrium mixed strategy.'}
                </small>
              </button>
            ))}
          </div>

          <div className="controls">
            <button type="button" className="btn" onClick={handleStart}>
              Start Game
            </button>
          </div>
        </div>
      )}

      {stepId === 'llm' && (
        <div className="panel fade-in" key="llm">
          <h2>3. LLM opponent</h2>
          <div className="field-row">
            <div className="field">
              <label htmlFor="model">Model</label>
              <input id="model" value={model} onChange={(e) => setModel(e.target.value)} placeholder="e.g. gpt-4o-mini, claude-3-5-sonnet-latest, llama3..." />
            </div>
            <div className="field">
              <label htmlFor="apiKey">API key</label>
              <input id="apiKey" type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="sk-..." />
            </div>
            <div className="field">
              <label htmlFor="baseUrl">Base URL</label>
              <input id="baseUrl" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} placeholder="https://api.openai.com/v1 (default)" />
            </div>
            <div className="field checkbox-field">
              <input id="remember" type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              <label htmlFor="remember" style={{ textTransform: 'none', letterSpacing: 0 }}>
                Remember on this device (localStorage)
              </label>
            </div>
          </div>
          <p className="sub" style={{ marginTop: 10 }}>
            Any OpenAI-compatible endpoint works here (OpenAI, OpenRouter, Groq, local Ollama...), plus Anthropic if the
            base URL points at api.anthropic.com. Your key is only sent from your browser to your local proxy server,
            then straight to the provider — it is never stored server-side.
          </p>

          <div className="controls">
            <button type="button" className="btn" disabled={!llmReady} onClick={handleStart}>
              Start Game
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

