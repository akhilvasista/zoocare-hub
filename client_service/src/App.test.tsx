import React, { useContext } from 'react';
import { act, render, screen } from '@testing-library/react';
import { AuthContext, AuthProvider } from './context/AuthContext';

const AuthState = () => {
  const auth = useContext(AuthContext);

  if (!auth) {
    throw new Error('AuthProvider is missing');
  }

  return (
    <div>
      <span data-testid="role">{auth.user?.role ?? 'signed-out'}</span>
      <button onClick={() => auth.login({ role: 'farmer', id: 'farmer-1' })}>
        Sign in
      </button>
      <button onClick={auth.logout}>Sign out</button>
    </div>
  );
};

describe('AuthProvider', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('recovers from malformed persisted authentication data', () => {
    window.localStorage.setItem('user', '{invalid-json');

    render(
      <AuthProvider>
        <AuthState />
      </AuthProvider>,
    );

    expect(screen.getByTestId('role')).toHaveTextContent('signed-out');
  });

  it('persists login state and clears it on logout', () => {
    render(
      <AuthProvider>
        <AuthState />
      </AuthProvider>,
    );

    act(() => {
      screen.getByRole('button', { name: 'Sign in' }).click();
    });

    expect(screen.getByTestId('role')).toHaveTextContent('farmer');
    expect(JSON.parse(window.localStorage.getItem('user') || '{}')).toMatchObject({
      role: 'farmer',
      id: 'farmer-1',
    });

    act(() => {
      screen.getByRole('button', { name: 'Sign out' }).click();
    });

    expect(screen.getByTestId('role')).toHaveTextContent('signed-out');
    expect(window.localStorage.getItem('user')).toBeNull();
  });
});
