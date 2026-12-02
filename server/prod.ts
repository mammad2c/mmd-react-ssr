/**
 * Production server: built to `build/server/index.js` by `yarn build` and
 * started with `yarn serve` (or `node build/server/index.js`).
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Manifest } from 'vite';
import { createApp, listen } from './app';

// Default to production mode (React, Express) when started with plain `node`.
// Written without `process.env.NODE_ENV` so the build does not inline it.
const { env } = process;
if (!env.NODE_ENV) {
  env.NODE_ENV = 'production';
}

const clientDir = fileURLToPath(new URL('../client', import.meta.url));
const manifest = JSON.parse(
  fs.readFileSync(path.join(clientDir, '.vite/manifest.json'), 'utf-8')
) as Manifest;

// imported after NODE_ENV is set, so react-dom loads its production build
const { createRequestHandler } = await import('../src/server');

const app = createApp();

// `dotfiles: 'ignore'` keeps build/client/.vite (the manifest) private
app.use(express.static(clientDir, { index: false, dotfiles: 'ignore' }));
app.use(createRequestHandler({ manifest }));

listen(http.createServer(app));
