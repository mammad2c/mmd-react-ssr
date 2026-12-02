/**
 * this file is only for rendering on server
 */
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import type { StaticRouterContext } from 'react-router';
import { Helmet } from 'react-helmet';
import serialize from 'serialize-javascript';
import type { Request } from 'express';
import App from './App';
import routes from './routes';
import type { AssetTags } from './assets';

export type RenderResult =
  | { redirect: string }
  | { status: number; html: string };

/**
 * @param data initial data resolved by getInitialData in components
 * @param req Express js request object
 * @param assets script and style tags of the client bundle
 * @param preloadedState preloaded state or other configuration, example usage: redux
 */
const render = (
  data: unknown[],
  req: Request,
  assets: AssetTags,
  preloadedState: unknown = {}
): RenderResult => {
  const context: StaticRouterContext = {};

  const html = renderToString(
    <StaticRouter location={req.url} context={context}>
      <App routes={routes} initialData={data} />
    </StaticRouter>
  );

  if (context.url) {
    return { redirect: context.url };
  }

  const helmet = Helmet.renderStatic();

  /**
   * if you configured store, such as redux, replace INITIAL_STATE value by: 
   * ${serialize(store.getState(), {
            isJSON: true
      })}
   */
  return {
    status: context.statusCode || 200,
    html: `
          <!DOCTYPE html>
          <html ${helmet.htmlAttributes.toString()}>
            <head>
              <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
              <meta charSet='utf-8' />
              <meta name="viewport" content="width=device-width, initial-scale=1" />
              ${helmet.title.toString()}
              ${helmet.meta.toString()}
              ${helmet.link.toString()}
              ${assets.head}
            </head>
            <body ${helmet.bodyAttributes.toString()}>
              <div id="app">${html}</div>
              <script>
                window.INITIAL_STATE =  ${serialize(preloadedState, {
                  isJSON: true,
                })};
              </script>
              <script>
                window.INITIAL_DATA = ${serialize(data, {
                  isJSON: true,
                })};
              </script>
              ${assets.body}
            </body>
          </html>`,
  };
};

export default render;
