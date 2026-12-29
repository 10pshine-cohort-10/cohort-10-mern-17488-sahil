import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import App from '../src/App';
import * as authService from '../src/services/authService';

jest.mock('../src/services/authService');

function renderApp(path = '/') {
  authService.getCurrentUser.mockRejectedValue(new Error('Unauthorized'));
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

  it('redirects dashboard to login when signed out', async () => {
    renderApp('/dashboard');
    expect(
      await screen.findByRole('heading', { name: 'Log in' }),
    ).toBeInTheDocument();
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
