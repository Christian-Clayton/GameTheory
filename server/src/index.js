import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { llmRouter } from './routes/llm.js';

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '256kb' }));

  const llmLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many LLM requests, please slow down.' },
  });

  app.use('/api/llm', llmLimiter, llmRouter);
  app.get('/api/health', (_req, res) => res.json({ ok: true }));

  return app;
}

if (process.env.NODE_ENV !== 'test') {
  const app = createApp();
  const port = Number(process.env.PORT) || 8787;
  app.listen(port, () => {
    console.log(`GameTheory LLM proxy listening on http://localhost:${port}`);
  });
}
