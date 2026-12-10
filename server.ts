import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { attachMultiplayerServer } from './src/server/multiplayerEngine.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));
  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  const httpServer = http.createServer(app);
  const mp = attachMultiplayerServer(httpServer);

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, ...mp.getStats() });
  });

  app.post('/api/mp/session', (_req, res) => {
    const sessionId = mp.createHttpSession();
    res.json({ ok: true, sessionId });
  });

  app.post('/api/mp/send', (req, res) => {
    const body = req.body as { sessionId?: string } | undefined;
    const sid = typeof body?.sessionId === 'string' ? body.sessionId : '';
    const result = mp.handleHttpSend(sid, body);
    res.json({ ok: true, ...result });
  });

  app.get('/api/mp/poll', (req, res) => {
    const sid = typeof req.query.sessionId === 'string' ? req.query.sessionId : '';
    const result = mp.handleHttpPoll(sid);
    res.json({ ok: true, ...result });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Forsaken Multiplayer server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
