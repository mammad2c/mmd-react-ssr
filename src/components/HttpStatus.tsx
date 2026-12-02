import type { ReactNode } from 'react';
import { Route } from 'react-router-dom';
import type { StaticRouterContext } from 'react-router';

interface HttpStatusProps {
  statusCode?: number;
  url?: string;
  children?: ReactNode;
}

function HttpStatus({ statusCode, url, children }: HttpStatusProps) {
  return (
    <Route
      render={({ staticContext }) => {
        // we have to check if staticContext exists
        // because it will be undefined if rendered through a BrowserRouter
        if (staticContext) {
          const context = staticContext as StaticRouterContext;
          context.statusCode = statusCode;
          context.url = url;
        }
        // @todo in Fiber, remove <div>
        return <div>{children}</div>;
      }}
    />
  );
}

export default HttpStatus;
