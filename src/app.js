import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { querySnacks } from './services/snackService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

export function createApp() {
  const app = express();

  app.disable('x-powered-by');

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ status: 'ok' });
  });

  app.get('/get', (req, res, next) => {
    try {
      const result = querySnacks(req.query.category);
      res.setHeader('Cache-Control', 'no-store');
      return res.status(result.status).json(result.payload);
    } catch (err) {
      return next(err);
    }
  });

  app.use(
    express.static(PUBLIC_DIR, {
      dotfiles: 'ignore',
      index: 'index.html',
      maxAge: '1h',
    }),
  );

  app.use((_req, res) => {
    res.status(404).json({ error: 'Not found.' });
  });

  app.use((_err, _req, res, _next) => {
    res.status(500).json({
      error: 'Something went wrong while loading snacks. Please try again.',
    });
  });

  return app;
}

const app = createApp();
export default app;
