/**
 * Development server: `yarn start`.
 *
 * Vite runs in middleware mode inside express: it serves the client modules
 * with React Fast Refresh, and `ssrLoadModule` loads the latest `src/server.ts`
 * on every request, so server rendering picks up edits without a restart.
 */
import http from 'node:http';
import { createServer as createViteServer } from 'vite';
import { createApp, listen } from './app';

const app = createApp();
const server = http.createServer(app);

const vite = await createViteServer({
  server: { middlewareMode: true, hmr: { server } },
  appType: 'custom',
});

app.use(vite.middlewares);

app.use(async (req, res, next) => {
  try {
    const { createRequestHandler } = (await vite.ssrLoadModule(
      '/src/server.ts'
    )) as typeof import('../src/server');

    await createRequestHandler({
      transformHtml: (html, request) =>
        vite.transformIndexHtml(request.originalUrl, html),
    })(req, res, next);
  } catch (error) {
    vite.ssrFixStacktrace(error as Error);
    next(error);
  }
});

listen(server);
