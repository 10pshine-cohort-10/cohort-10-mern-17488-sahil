import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App';
import * as authService from '../src/services/authService';

jest.mock('../src/services/authService');

describe('Authentication UI and routes', () => {
  beforeEach(() => {
    authService.getCurrentUser.mockRejectedValue(new Error('Unauthorized'));
  });

  it('redirects unauthenticated users from /dashboard to /login', async () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole('heading', { name: 'Log in' }),
    ).toBeInTheDocument();
  });

  it('shows validation error when submitting empty login form', async () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <App />
      </MemoryRouter>,
    );

    const submitButton = await screen.findByRole('button', { name: 'Log in' });
    fireEvent.click(submitButton);

    expect(
      await screen.findByText('Email and password are required'),
    ).toBeInTheDocument();
  });

  it('logs in and navigates to dashboard', async () => {
    authService.loginUser.mockResolvedValue({
      data: { id: 1, name: 'Sahil', email: 'sahil@example.com' },
    });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <App />
      </MemoryRouter>,
    );

    fireEvent.change(await screen.findByLabelText('Email'), {
      target: { value: 'sahil@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(
      await screen.findByText('Signed in as sahil@example.com'),
    ).toBeInTheDocument();
  });

  it('shows validation error when passwords do not match on register', async () => {
    render(
      <MemoryRouter initialEntries={['/register']}>
        <App />
      </MemoryRouter>,
    );

    fireEvent.change(await screen.findByLabelText('Name'), {
      target: { value: 'Sahil' },
    });
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'sahil@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'password123' },
    });
    fireEvent.change(screen.getByLabelText('Confirm password'), {
      target: { value: 'different123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign up' }));

    expect(
      await screen.findByText('Passwords do not match'),
    ).toBeInTheDocument();
  });

  it('restores session on /dashboard and logs out', async () => {
    authService.getCurrentUser.mockResolvedValue({
      data: { id: 1, name: 'Sahil', email: 'sahil@example.com' },
    });
    authService.logoutUser.mockResolvedValue({ success: true });

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    expect(
      await screen.findByText('Signed in as sahil@example.com'),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Log out' }));

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Log in' }),
      ).toBeInTheDocument();
    });
  });
});
