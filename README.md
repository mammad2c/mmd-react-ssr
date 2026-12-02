# mmd-react-ssr

A React Server Side rendered application template (isomorphic) with support fetch data like Next.js using React Router

![demo](demo.gif)

**Note**: Updated project for using `react@17` 🔥

**Note**: Built with [`Vite`](https://vite.dev/) and written in `TypeScript` 🔥

🔥 Using React Router.

🔥 Support React Fast Refresh (hot reloading) with [`@vitejs/plugin-react`](https://github.com/vitejs/vite-plugin-react).

🔥 Server side rendering with Vite's SSR support and an `express` server.

🔥 Code splitting with dynamic `import()`, server rendered and hydrated without a loading flash. See [Code splitting](#code-splitting).

🔥 Type checking with `TypeScript` (`strict` mode).

🔥 Code validation with `eslint`, `airbnb` and `typescript-eslint`.

🔥 Code formatting with `prettier`.

🔥 Style validation and formatter with `stylelint`.

🔥 Unit testing with [`vitest`](https://vitest.dev/) and `react-testing-library`.

🔥 Support `postCSS`.

🔥 Support `SASS/SCSS` by default. Import all your `SASS/SCSS` files in `styles/App.scss`.

🔥 You can extend configs and setup your needs. The build is configured in `vite.config.ts`, and the node servers live in the `server` directory.

## Requirements

- `NodeJs` v22.12 or above
- `yarn`

**Note**: this project relay on `yarn` and `node_modules` will relay on that. it will throw error if you use `npm` to run commands.

## How to use

1- git clone this project.

2- remove `.git` folder.

3- `yarn install`

4- `yarn start`

now start coding !!

you can see in `http://localhost:3000`. Set the `PORT` environment variable to use another port.

## Project structure

- `src/client.tsx`: client entry, hydrates the server rendered html.
- `src/server.ts`: server rendering entry, matches routes, runs `getInitialData` and renders the page.
- `src/render.tsx`: renders the html document.
- `src/routes.ts`: route definitions.
- `server/dev.ts`: development server (`yarn start`), runs Vite in middleware mode inside `express`.
- `server/prod.ts`: production server, built to `build/server/index.js`.
- `vite.config.ts`: Vite (build) and Vitest (tests) config.

## Scripts

- `yarn start`: start the development server with hot reloading.
- `yarn build`: type check and build the client (`build/client`) and the server (`build/server`).
- `yarn serve`: run the production build.
- `yarn test` / `yarn test:watch`: run tests.
- `yarn typecheck`: type check with `tsc`.
- `yarn lint:ts` / `yarn lint:styles`: lint (and fix) code and styles.
- `yarn format`: format files with `prettier`.

## Production and Deployment

1- Run `yarn build`. a `build` folder will be created that ready for deployment.

2- Now serve the `build` folder with `NodeJs`: `yarn serve`, or

`node build/server/index.js`

the production server runs with `NODE_ENV=production` unless `NODE_ENV` is already set. Install the `dependencies` (not `devDependencies`) next to the `build` folder when deploying, for example with `yarn install --production --ignore-scripts`.

note: Suggest using [`pm2`](http://pm2.keymetrics.io/)

## How to fetch data ssr

All route components with a `static property` called `getInitialData` can fetch data on `server` and pass down data as props called `initialData`.
you can see examples in `screens/Projects.tsx` or `screens/About.tsx`.

#### Steps:

2- add a `static async getInitialData` to the a route component:

- after component definition (`PageComponent` from `src/types.ts` types the props and `getInitialData`):

```tsx
const Component: PageComponent<User[]> = ({ initialData }) => {
  // ...
};

Component.getInitialData = async ({ match, req, res, history, location }) => {
  const api = await axios.get<User[]>(
    'https://jsonplaceholder.typicode.com/users'
  );

  return api.data;
};
```

- or during component definition, with a class component:

```tsx
class Component extends React.Component<PageProps<User[]>> {
  static async getInitialData({
    match,
    req,
    res,
    history,
    location,
  }: InitialDataContext) {
    const api = await axios.get<User[]>(
      'https://jsonplaceholder.typicode.com/users'
    );

    return api.data;
  }
}
```

note: we use axios because support node.js and browser.

3- now you can access your fetched data as `initialData` component props;

## getInitialData parameters:

- match (matched route, both on server and client)
- req (request object ExpressJs, only server)
- res (response object ExpressJs, only server)
- history (react router history, only client)
- location (react router location, only client)

## RouteComponents props

- `initialData`: fetched data for SSR. If you don't make SSR this component it will be `null`.
- `reFetch`: fetch again data by calling `getInitialData` if provided in component
- `isLoading`: loading when getting data with `getInitialData`.
- `RouteComponentProps` provided by `react-router`. You can see them here [withRouter](https://reacttraining.com/react-router/core/api/withRouter)

## How to manage `head`

you can use `react-helmet` like before in your components.

## Code splitting

Code splitting in this project is implemented with dynamic `import()`, which Vite splits into separate chunks.

For routes component you should use our `asyncComponent` in `routes.ts` file. the `asyncComponent` will take care of code splitting and `getInitialData` if provided on component. see usage in `routes.ts`.

example:

`asyncComponent(() => import('./screens/Projects'))`

The server loads the route module before rendering, so split routes are server rendered, and the client loads it before hydrating. During SSR a small Vite plugin in `vite.config.ts` adds the module id to `asyncComponent` calls written in this form, so the server can add `<link rel="modulepreload">` tags for the route's chunk.

Inside `asyncComponent` we use a simple `loading ...` message until component loaded completely (on client side navigation). If you want you can customize it.

For other components you can use `React.lazy` with `Suspense`, but note that React 17 can't render them on the server.

## How to test

1- create folder `__tests__` under your component directory.

2- create file with `filename.test.tsx` or `filename.spec.tsx`. for example `Projects.spec.tsx`.

3- write tests. [`vitest`](https://vitest.dev/) runs them with jest compatible globals (`describe`, `it`, `expect`) in a `jsdom` environment.

4- enter `yarn test` for run tests, or `yarn test:watch` to run in watch mode.

note: you can create test file without `__tests__` folder but for better file structure keep it in `__tests__`.

---

# Inspiration

- [razzle](https://github.com/jaredpalmer/razzle)
- [facebookincubator/create-react-app](https://github.com/facebookincubator/create-react-app)
- [zeit/next.js](https://github.com/zeit/next.js)
- [after.js](https://github.com/jaredpalmer/after.js)
- [jaredpalmer/react-router-nextjs-like-data-fetching](https://github.com/jaredpalmer/react-router-nextjs-like-data-fetching)
- [vue-cli](https://cli.vuejs.org/)
