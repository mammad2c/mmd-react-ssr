/**
 * Server side rendering entry. Loaded by `server/dev.ts` through Vite in
 * development and bundled into `build/server` by `vite build --ssr`.
 */
/* eslint-disable no-console */
import type { NextFunction, Request, Response } from 'express';
import type { Manifest } from 'vite';
import { matchPath } from 'react-router-dom';
import routes from './routes';
import render from './render';
import { getAssetTags } from './assets';

export interface RequestHandlerOptions {
  /** client build manifest; omitted in development */
  manifest?: Manifest;
  /** post-process the rendered html (Vite's transformIndexHtml in development) */
  transformHtml?: (html: string, req: Request) => Promise<string>;
}

export function createRequestHandler({
  manifest,
  transformHtml,
}: RequestHandlerOptions = {}) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      next();
      return;
    }

    /**
     * you can configure your store (etc: redux store) with preloadedState here.
     * or you can pass other objects you want as preloadedState for other usages.
     *
     * redux example:
     * const preloadedState = { token: 'sample token', profile: 'current user profile' }
     * const store = configureStore(preloadedState)
     *
     */

    // store configuration here

    const matches = routes.map((route) => {
      const match = matchPath(req.path, {
        path: route.path,
        exact: route.exact,
      });

      if (!match) {
        return null;
      }

      // We then look for static getInitialData function on each top level component
      const { component } = route;
      const getInitialData = () =>
        component.getInitialData
          ? component.getInitialData({ match, req, res })
          : Promise.resolve(null);

      return {
        route,
        match,
        promise: component.load
          ? component.load().then(getInitialData)
          : getInitialData(),
      };
    });

    let data: unknown[];
    try {
      data = await Promise.all(
        matches.map((match) => (match ? match.promise : null))
      );
    } catch (error) {
      const { message, stack } = error as Error;
      console.log('error', message);
      res.status(500).json({ error: message, stack });
      return;
    }

    try {
      const moduleIds = matches
        .map((match) => match?.route.component.moduleId)
        .filter((id): id is string => !!id);

      // you can pass store.getState() as 4th parameter to render
      const result = render(data, req, getAssetTags(manifest, moduleIds));

      if ('redirect' in result) {
        res.redirect(result.redirect);
        return;
      }

      const html = transformHtml
        ? await transformHtml(result.html, req)
        : result.html;
      res.status(result.status).set('Content-Type', 'text/html').send(html);
    } catch (error) {
      next(error);
    }
  };
}

export default createRequestHandler;
