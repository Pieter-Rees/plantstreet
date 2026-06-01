import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CookieBanner } from './cookie-banner';

describe('CookieBanner', () => {
  it('shows when consent not stored', () => {
    localStorage.clear();
    render(<CookieBanner />);
    expect(screen.getByRole('dialog', { name: 'Cookie consent' })).toBeInTheDocument();
  });

  it('hides after accept', () => {
    localStorage.clear();
    render(<CookieBanner />);
    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
    expect(localStorage.getItem('plantstreet_cookie_consent')).toBe('true');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('stays hidden when consent exists', () => {
    localStorage.setItem('plantstreet_cookie_consent', 'true');
    render(<CookieBanner />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
