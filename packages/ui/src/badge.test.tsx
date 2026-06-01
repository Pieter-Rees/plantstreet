import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Badge } from './badge';

describe('Badge', () => {
  it('renders live variant', () => {
    render(<Badge variant="live">LIVE</Badge>);
    expect(screen.getByText('LIVE')).toBeInTheDocument();
  });

  it('renders secondary variant', () => {
    render(<Badge variant="secondary">Upcoming</Badge>);
    expect(screen.getByText('Upcoming')).toBeInTheDocument();
  });
});
