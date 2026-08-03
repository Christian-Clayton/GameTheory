import { Router } from 'express';
import { callLlm } from '../llmClient.js';
import { buildMovePrompt, parseMoveResponse } from '../promptBuilder.js';

export const llmRouter = Router();

const MAX_MATRIX_SIZE = 10;

llmRouter.post('/move', async (req, res) => {
  try {
    const { config, scenarioName, strategyLabels, matrix, history, player } = req.body ?? {};

    if (!config || typeof config.apiKey !== 'string' || !config.apiKey.trim()) {
      return res.status(400).json({ error: 'Missing API key.' });
    }
    if (typeof config.model !== 'string' || !config.model.trim()) {
      return res.status(400).json({ error: 'Missing model name.' });
    }
    if (player !== 'row' && player !== 'col') {
      return res.status(400).json({ error: 'player must be "row" or "col".' });
    }
    if (!Array.isArray(strategyLabels) || strategyLabels.length < 2 || strategyLabels.length > MAX_MATRIX_SIZE) {
      return res.status(400).json({ error: 'Invalid strategyLabels.' });
    }
    if (!Array.isArray(matrix) || matrix.length !== strategyLabels.length) {
      return res.status(400).json({ error: 'Invalid matrix.' });
    }

    const prompt = buildMovePrompt({ scenarioName, strategyLabels, matrix, history: history ?? [], player });
    const { text } = await callLlm({
      apiKey: config.apiKey,
      model: config.model,
      baseUrl: config.baseUrl,
      prompt,
    });

    const parsed = parseMoveResponse(text, strategyLabels.length);
    if (!parsed) {
      return res.status(502).json({ error: 'Could not parse a valid move from the model response.', raw: text });
    }
    res.json({ move: parsed.move, rationale: parsed.rationale, raw: text });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error contacting LLM provider.';
    res.status(502).json({ error: message });
  }
});
