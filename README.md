# Game Theory Lab

An interactive game-theory playground: classic matrix games (Prisoner's Dilemma, Stag
Hunt, Chicken, generalized Rock-Paper-Scissors, and arbitrary random matrices) at
selectable grid sizes, played in three modes:

- **Human vs Human** — two players share one screen; each pick stays hidden until both lock in.
- **Human vs Computer** — a rule-based bot with **Easy** (random), **Medium** (best-response
  to your last move), and **Hard** (exploits patterns in your play, falling back to an
  approximate Nash-equilibrium mixed strategy via fictitious play) difficulty.
- **Human vs AI** — bring your own model name, API key, and (optionally) base URL, and play
  against a real LLM. Any OpenAI-compatible endpoint works (OpenAI, OpenRouter, Groq, local
  Ollama...), plus Anthropic if the base URL points at `api.anthropic.com` — the server
  auto-detects which shape to use.

## Why this exists

This started as a single hard-coded 3x3 HTML matrix game and was rebuilt as a small
full-stack project to demonstrate: a from-scratch game-theory engine (payoff matrix
generators, best response, empirical-distribution exploitation, fictitious-play Nash
approximation), a resilient API proxy with graceful degradation, and a React UI — all
covered by unit tests.

## Project structure

```
client/   React + Vite (plain JS/JSX) — UI, game engine, AI, reducer, tests
server/   Express (plain JS) — LLM proxy so the browser never talks to providers directly
```

## Getting started

```bash
npm install        # installs both workspaces
npm run dev         # runs the Express proxy (localhost:8787) + Vite dev server (localhost:5173)
npm test            # runs client + server unit tests (vitest)
npm run build        # production client build -> client/dist
```

Open http://localhost:5173. The "Human vs Computer" and "Human vs Human" modes work with
no setup. "Human vs AI" requires the server (`npm run dev` starts it automatically) plus
your own API key, entered in the setup screen.

## How the AI works

- **Easy**: uniform random move.
- **Medium**: pure best response to your most recent move (myopic, exploitable on purpose).
- **Hard**: builds a Laplace-smoothed empirical distribution of your past moves and best-responds
  to it once there's enough history; before that (or occasionally afterward, to stay
  unpredictable) it samples from an approximate Nash equilibrium computed via **fictitious
  play** — both players repeatedly best-respond to the other's empirical distribution.
  This provably converges to the Nash equilibrium for zero-sum games and is used as a
  principled heuristic for general-sum games.
- **LLM opponent**: the server builds a text prompt describing the payoff matrix and move
  history, asks the model for a strict-JSON `{"move": <index>}` response, and parses it with
  a numeric fallback. If the provider call fails or the response can't be parsed, the game
  falls back to the Hard rule-based bot for that round rather than stalling.
- **Classic games at larger grids**: Prisoner's Dilemma, Stag Hunt, and Chicken scale up to
  3x3 and 4x4 by bilinearly blending each cell between the original two pure strategies —
  exact at 2x2, with intermediate strategies labeled relative to the two endpoints (e.g.
  "Mostly Cooperate").

## Security notes

- API keys are entered client-side and sent only to your own locally running proxy, which
  forwards them to the detected provider over HTTPS — the key is never stored server-side
  and only persisted client-side in `localStorage` if you explicitly opt in.
- The `/api/llm/move` route validates all inputs (required API key/model, matrix size caps,
  required fields) and is rate-limited (30 requests/minute/IP).

## Testing

`client/src/engine`, `client/src/ai`, and `client/src/state` are pure functions covered by
vitest unit tests. `server/src` has vitest + supertest tests for prompt building, response
parsing, and the HTTP route (including provider failure and malformed-response paths).
