import { useState } from 'react';
import { hydrate } from 'react-dom';
import { BrowserRouter, matchPath } from 'react-router-dom';
import App from './App';
import routes from './routes';
import withSSR from './withSSR';
import type { AppRoute, PageComponent } from './types';

/**
 * you can now get INITIAL_STATE from server here.
 * right now we do nothing with it and just remove it from window in production
 */
const initialData = window.INITIAL_DATA;

if (import.meta.env.PROD) {
  delete window.INITIAL_STATE;
  delete window.INITIAL_DATA;
}

const isAsyncComponent = (component: PageComponent) => !!component.load;

/**
 * wrap all routes need to get data from server
 */
const wrappedRoutes: AppRoute[] = routes.map((item) =>
  isAsyncComponent(item.component)
    ? item
    : {
        ...item,
        component: item.component.getInitialData
          ? withSSR(item.component)
          : item.component,
      }
);

/**
 * load the code-split route modules matching the current url before hydrating,
 * so the client renders the same markup the server did.
 */
async function allReady() {
  await Promise.all(
    wrappedRoutes.map((route) => {
      const match = matchPath(window.location.pathname, route);
      if (match && route.component.load) {
        return route.component.load();
      }
      return undefined;
    })
  );
}

function Client() {
  const [data, setData] = useState(initialData);

  const resetInitialData = () => {
    if (data && data.length !== 0) {
      setData([]);
    }
  };

  return (
    <BrowserRouter>
      <App
        routes={wrappedRoutes}
        initialData={data}
        resetInitialData={resetInitialData}
      />
    </BrowserRouter>
  );
}

allReady().then(() => {
  hydrate(<Client />, document.getElementById('app'));
});
