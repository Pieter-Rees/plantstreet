import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AuthPage } from './auth-page';

describe('AuthPage', () => {
  it('renders title and children', () => {
    render(
      <AuthPage title="Log in" footer={<p>Footer</p>}>
        <input aria-label="Email" />
      </AuthPage>,
    );

    expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByText('Footer')).toBeInTheDocument();
  });
});
