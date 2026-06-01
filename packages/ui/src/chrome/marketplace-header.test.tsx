import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MarketplaceHeader } from './marketplace-header';

vi.mock('next/link', () => ({
  default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
}));

describe('MarketplaceHeader', () => {
  it('shows sign up when logged out', () => {
    render(<MarketplaceHeader user={null} onLogout={vi.fn()} />);

    expect(screen.getByRole('link', { name: 'Log in' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sign up' })).toBeInTheDocument();
  });

  it('shows orders and logout when logged in', () => {
    render(<MarketplaceHeader user={{ displayName: 'Plant Fan' }} onLogout={vi.fn()} />);

    expect(screen.getByRole('link', { name: 'Orders' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument();
    expect(screen.getByText('Plant Fan')).toBeInTheDocument();
  });
});
