import { render, screen } from '@testing-library/react';
import { StaticRouter } from 'react-router-dom';
import App from '../src/App';
import routes from '../src/routes';

describe('App', () => {
  it('renders the route matching the location', () => {
    render(
      <StaticRouter location="/">
        <App routes={routes} />
      </StaticRouter>
    );

    expect(screen.getByRole('heading', { name: 'Welcome' })).toBeTruthy();
  });

  it('renders the 404 page for unknown routes', () => {
    render(
      <StaticRouter location="/missing">
        <App routes={routes} />
      </StaticRouter>
    );

    expect(screen.getByText('404. Not Found.')).toBeTruthy();
  });
});
