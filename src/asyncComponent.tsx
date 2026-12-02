import { Component } from 'react';
import type { InitialDataContext, PageComponent, PageProps } from './types';

// This make debugging easier. Components will show as SSR(MyComponent) in
// react-dev-tools.
function getDisplayName(
  WrappedComponent: { displayName?: string; name?: string } | null
) {
  return (
    (WrappedComponent &&
      (WrappedComponent.displayName || WrappedComponent.name)) ||
    'Component'
  );
}

interface AsyncComponentState {
  data: unknown;
  isLoading: boolean;
  Component: PageComponent | null;
}

/**
 * Code-split a route component with a dynamic `import()`.
 *
 * The module is loaded before rendering (by the server before `renderToString`
 * and by the client before `hydrate`), so split routes are server rendered and
 * hydrate without a loading flash.
 *
 * @param loader `() => import('./screens/Page')`
 * @param moduleId source module id of the page, injected automatically during
 * SSR by the `async-component-module-id` Vite plugin so the server can preload
 * the route chunk. You don't need to pass it yourself.
 */
export default function asyncComponent(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  loader: () => Promise<{ default: PageComponent<any> }>,
  moduleId?: string
): PageComponent {
  let LoadedComponent: PageComponent | null = null;

  class SSR extends Component<PageProps, AsyncComponentState> {
    static displayName = `asyncComponent SSR(${getDisplayName(null)})`;

    static moduleId = moduleId;

    static async load() {
      const res = await loader();
      LoadedComponent = res.default;
      SSR.displayName = `asyncComponent SSR(${getDisplayName(
        LoadedComponent
      )})`;
    }

    static getInitialData(ctx: InitialDataContext) {
      // Need to call the wrapped components getInitialData if it exists
      if (!LoadedComponent) {
        return Promise.resolve(null);
      }

      return LoadedComponent.getInitialData
        ? LoadedComponent.getInitialData(ctx)
        : Promise.resolve(null);
    }

    constructor(props: PageProps) {
      super(props);
      this.state = {
        data: props.initialData,
        isLoading: !props.initialData,
        Component: LoadedComponent,
      };
    }

    componentDidMount() {
      SSR.load().then(this.updateState);
    }

    componentWillUnmount() {
      const { resetInitialData } = this.props;

      if (resetInitialData) {
        resetInitialData();
      }
    }

    updateState = () => {
      const { Component: ComponentState } = this.state;
      // Only update state if we don't already have a reference to the
      // component, this prevent unnecessary renders.
      if (ComponentState !== LoadedComponent) {
        this.setState({
          Component: LoadedComponent,
        });
      }

      const { data } = this.state;

      if (!data) {
        this.fetchData();
      }
    };

    fetchData = () => {
      // if this.state.data is null, that means that the we are on the client.
      // To get the data we need, we just call getInitialData again on mount.
      const { match, history, location } = this.props;
      this.setState({ isLoading: true });
      SSR.getInitialData({ match, history, location }).then(
        (data) => {
          this.setState({ data, isLoading: false });
        },
        (error) => {
          this.setState(() => ({
            data: { error },
            isLoading: false,
          }));
        }
      );
    };

    render() {
      // Flatten out all the props.
      const { initialData, ...rest } = this.props;
      const { data, isLoading, Component: ComponentState } = this.state;

      //  if we wanted to create an app-wide error component,
      //  we could also do that here using <HTTPStatus />. However, it is
      //  more flexible to leave this up to the Routes themselves.
      //
      // if (rest.error && rest.error.code) {
      //   <HttpStatus statusCode={rest.error.code || 500}>
      //     {/* cool error screen based on status code */}
      //   </HttpStatus>
      // }
      if (!ComponentState) {
        return <div>loading page ...</div>;
      }

      if (isLoading) {
        return <div>loading data ...</div>;
      }

      return (
        <ComponentState
          {...rest}
          reFetch={this.fetchData}
          isLoading={isLoading}
          initialData={data}
        />
      );
    }
  }

  return SSR;
}
