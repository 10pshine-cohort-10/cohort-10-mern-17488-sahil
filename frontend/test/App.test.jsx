import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import App from '../src/App';

function renderApp(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('App routing', () => {
  it('redirects the home page to login', () => {
    renderApp();
    expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument();
  });

  it('renders the registration page', () => {
    renderApp('/register');
    expect(screen.getByRole('heading', { name: 'Sign up' })).toBeInTheDocument();
  });

  it('renders the dashboard page', () => {
    renderApp('/dashboard');
    expect(screen.getByRole('heading', { name: 'My Notes' })).toBeInTheDocument();
  });

  it('shows a 404 for unknown routes', () => {
    renderApp('/invalid-route');
    expect(
      screen.getByRole('heading', {
        name: '404 - Page Not Found',
      }),
    ).toBeInTheDocument();
  });
});
