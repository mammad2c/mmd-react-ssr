import { Component } from 'react';
import type { InitialDataContext, PageComponent, PageProps } from './types';

// This make debugging easier. Components will show as SSR(MyComponent) in
// react-dev-tools.
function getDisplayName(WrappedComponent: {
  displayName?: string;
  name?: string;
}) {
  return WrappedComponent.displayName || WrappedComponent.name || 'Component';
}

interface WithSSRState {
  data: unknown;
  isLoading: boolean;
}

// This is a Higher Order Component that abstracts duplicated data fetching
// on the server and client.
export default function withSSR<Data>(
  Page: PageComponent<Data>
): PageComponent<Data> {
  class SSR extends Component<PageProps<Data>, WithSSRState> {
    static displayName = `withSSR(${getDisplayName(Page)})`;

    static getInitialData(ctx: InitialDataContext) {
      // Need to call the wrapped components getInitialData if it exists
      return Page.getInitialData
        ? Page.getInitialData(ctx)
        : Promise.resolve(null);
    }

    constructor(props: PageProps<Data>) {
      super(props);
      this.state = {
        data: props.initialData,
        isLoading: !props.initialData,
      };
    }

    componentDidMount() {
      const { data } = this.state;
      if (!data && Page.getInitialData) {
        this.fetchData();
      }
    }

    componentWillUnmount() {
      const { resetInitialData } = this.props;

      if (resetInitialData) {
        resetInitialData();
      }
    }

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
      const { data, isLoading } = this.state;

      //  if we wanted to create an app-wide error component,
      //  we could also do that here using <HTTPStatus />. However, it is
      //  more flexible to leave this up to the Routes themselves.
      //
      // if (rest.error && rest.error.code) {
      //   <HttpStatus statusCode={rest.error.code || 500}>
      //     {/* cool error screen based on status code */}
      //   </HttpStatus>
      // }
      if (isLoading) {
        return <div>loading data ...</div>;
      }

      return (
        <Page
          {...rest}
          reFetch={this.fetchData}
          isLoading={isLoading}
          // on a failed fetch `data` is `{ error }`, as before the TS migration
          initialData={data as Data | null}
        />
      );
    }
  }

  return SSR;
}
