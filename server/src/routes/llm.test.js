import { afterEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../index.js';

const matrix = [
  [[3, 3], [0, 5]],
  [[5, 0], [1, 1]],
];

function baseBody(overrides = {}) {
  return {
    config: { apiKey: 'test-key', model: 'gpt-4o-mini' },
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
      .send(baseBody({ config: { model: 'gpt-4o-mini' } }));
    expect(res.status).toBe(400);
  });

  it('rejects a request with no model name', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/api/llm/move')
      .send(baseBody({ config: { apiKey: 'x' } }));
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

  it('auto-detects the Anthropic endpoint when baseUrl points at api.anthropic.com', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ content: [{ text: '{"move": 0}' }] }),
    });
    vi.stubGlobal('fetch', fetchMock);
    const app = createApp();
    const res = await request(app)
      .post('/api/llm/move')
      .send(baseBody({ config: { apiKey: 'k', model: 'claude-3-5-sonnet', baseUrl: 'https://api.anthropic.com' } }));
    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith('https://api.anthropic.com/v1/messages', expect.any(Object));
  });

  it('defaults to the OpenAI endpoint when no baseUrl is given', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ choices: [{ message: { content: '{"move": 0}' } }] }),
    });
    vi.stubGlobal('fetch', fetchMock);
    const app = createApp();
    const res = await request(app)
      .post('/api/llm/move')
      .send(baseBody({ config: { apiKey: 'k', model: 'gpt-4o-mini' } }));
    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith('https://api.openai.com/v1/chat/completions', expect.any(Object));
  });

  it('uses a custom baseUrl for OpenAI-compatible endpoints', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ choices: [{ message: { content: '{"move": 0}' } }] }),
    });
    vi.stubGlobal('fetch', fetchMock);
    const app = createApp();
    const res = await request(app)
      .post('/api/llm/move')
      .send(baseBody({ config: { apiKey: 'k', model: 'llama3', baseUrl: 'https://openrouter.ai/api/v1' } }));
    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith('https://openrouter.ai/api/v1/chat/completions', expect.any(Object));
  });
});
