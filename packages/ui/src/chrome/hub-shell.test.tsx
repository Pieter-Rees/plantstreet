import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { HubShell } from './hub-shell';

vi.mock('next/link', () => ({
  default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/listings',
}));

describe('HubShell', () => {
  it('renders nav and children', () => {
    render(
      <HubShell user={{ displayName: 'Seller One' }} onLogout={vi.fn()}>
        <p>Page content</p>
      </HubShell>,
    );

    expect(screen.getByText('Page content')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Listings' })).toBeInTheDocument();
    expect(screen.getByText('Seller One')).toBeInTheDocument();
  });
});
