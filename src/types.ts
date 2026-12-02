import type { ComponentType } from 'react';
import type { match as Match, RouteComponentProps } from 'react-router-dom';
import type { Request, Response } from 'express';

/**
 * Argument passed to a route component's `getInitialData`.
 * `req`/`res` only exist on the server, `history`/`location` only on the client.
 */
export interface InitialDataContext {
  match: Match;
  req?: Request;
  res?: Response;
  history?: RouteComponentProps['history'];
  location?: RouteComponentProps['location'];
}

export type GetInitialData<Data = unknown> = (
  ctx: InitialDataContext
) => Promise<Data | null>;

/** Props every route component receives. */
export interface PageProps<Data = unknown> extends RouteComponentProps {
  initialData: Data | null;
  isLoading?: boolean;
  reFetch?: () => void;
  resetInitialData?: () => void;
}

/** A route component, optionally with SSR data fetching and code splitting. */
export type PageComponent<Data = unknown> = ComponentType<PageProps<Data>> & {
  getInitialData?: GetInitialData<Data>;
  /** Present on `asyncComponent` routes: loads the code-split module. */
  load?: () => Promise<void>;
  /** Present on `asyncComponent` routes during SSR: source module id used to preload its chunk. */
  moduleId?: string;
};

export interface AppRoute {
  path: string;
  exact?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: PageComponent<any>;
}
