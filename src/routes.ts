import asyncComponent from './asyncComponent';
import type { AppRoute } from './types';

// route components
import Home from './screens/Home';
import About from './screens/About';
import NotFound from './components/NotFound';

const routes: AppRoute[] = [
  {
    path: '/',
    exact: true,
    component: Home,
  },
  {
    path: '/about',
    exact: true,
    component: About,
  },
  {
    path: '/projects',
    exact: true,
    component: asyncComponent(() => import('./screens/Projects')),
  },
  {
    path: '*',
    component: NotFound,
  },
];

export default routes;
