import { afterEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../index.js';

const matrix = [
  [[3, 3], [0, 5]],
  [[5, 0], [1, 1]],
];

function baseBody(overrides = {}) {
  return {
    config: { provider: 'openai', apiKey: 'test-key', model: 'gpt-4o-mini' },
    scenarioName: "Prisoner's Dilemma",
    strategyLabels: ['Cooperate', 'Defect'],
    matrix,
    history: [],
    player: 'row',
    ...overrides,
  };
}

describe('POST /api/llm/move', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('rejects a request with no API key', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/api/llm/move')
      .send(baseBody({ config: { provider: 'openai', model: 'gpt-4o-mini' } }));
    expect(res.status).toBe(400);
  });

  it('rejects an invalid provider', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/api/llm/move')
      .send(baseBody({ config: { provider: 'bogus', apiKey: 'x', model: 'gpt-4o-mini' } }));
    expect(res.status).toBe(400);
  });

  it('returns a parsed move on a successful provider response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ choices: [{ message: { content: '{"move": 1, "rationale": "Defect is dominant."}' } }] }),
      })
    );
    const app = createApp();
    const res = await request(app).post('/api/llm/move').send(baseBody());
    expect(res.status).toBe(200);
    expect(res.body.move).toBe(1);
    expect(res.body.rationale).toBe('Defect is dominant.');
  });

  it('returns 502 when the provider response cannot be parsed into a valid move', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ choices: [{ message: { content: 'I refuse to decide.' } }] }),
      })
    );
    const app = createApp();
    const res = await request(app).post('/api/llm/move').send(baseBody());
    expect(res.status).toBe(502);
  });

  it('returns 502 when the upstream provider errors', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 401, text: async () => 'Invalid API key' })
    );
    const app = createApp();
    const res = await request(app).post('/api/llm/move').send(baseBody());
    expect(res.status).toBe(502);
  });

  it('routes to the Anthropic endpoint when provider is anthropic', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ content: [{ text: '{"move": 0}' }] }),
    });
    vi.stubGlobal('fetch', fetchMock);
    const app = createApp();
    const res = await request(app)
      .post('/api/llm/move')
      .send(baseBody({ config: { provider: 'anthropic', apiKey: 'k', model: 'claude-3-5-sonnet' } }));
    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith('https://api.anthropic.com/v1/messages', expect.any(Object));
  });

  it('requires baseUrl for the openai-compatible provider', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/api/llm/move')
      .send(baseBody({ config: { provider: 'openai-compatible', apiKey: 'k', model: 'llama3' } }));
    expect(res.status).toBe(400);
  });
});
