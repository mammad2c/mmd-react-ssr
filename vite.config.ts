import path from 'node:path';
import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const ASYNC_COMPONENT_IMPORT =
  /asyncComponent\(\s*\(\)\s*=>\s*import\(\s*(['"])([^'"]+)\1\s*\)\s*\)/g;

/**
 * During SSR, rewrite `asyncComponent(() => import('./Page'))` into
 * `asyncComponent(() => import('./Page'), 'src/Page.tsx')` so the server knows
 * which client chunk a rendered route needs and can preload it (the job
 * `@loadable/babel-plugin` did before).
 */
function asyncComponentModuleId(): Plugin {
  let root = process.cwd();

  return {
    name: 'async-component-module-id',
    enforce: 'pre',
    configResolved(config) {
      root = config.root;
    },
    async transform(code, id, options) {
      if (!options?.ssr || !code.includes('asyncComponent(')) {
        return null;
      }

      const matches = [...code.matchAll(ASYNC_COMPONENT_IMPORT)];
      if (matches.length === 0) {
        return null;
      }

      let result = '';
      let lastIndex = 0;
      // eslint-disable-next-line no-restricted-syntax
      for (const match of matches) {
        const [call, , specifier] = match;
        // eslint-disable-next-line no-await-in-loop
        const resolved = await this.resolve(specifier, id);
        if (resolved) {
          const moduleId = path
            .relative(root, resolved.id.split('?')[0])
            .split(path.sep)
            .join('/');
          result += code.slice(lastIndex, match.index);
          result += `${call.slice(0, -1)}, ${JSON.stringify(moduleId)})`;
          lastIndex = match.index + call.length;
        }
      }

      return { code: result + code.slice(lastIndex), map: null };
    },
  };
}

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), asyncComponentModuleId()],
  build: isSsrBuild
    ? {
        outDir: 'build/server',
        // public/ is served from the client build
        copyPublicDir: false,
        rollupOptions: {
          input: { index: 'server/prod.ts' },
        },
      }
    : {
        outDir: 'build/client',
        manifest: true,
        rollupOptions: {
          input: 'src/client.tsx',
        },
      },
  test: {
    environment: 'jsdom',
    globals: true,
  },
}));
