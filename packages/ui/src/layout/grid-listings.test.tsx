import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { GridListings } from './grid-listings';

describe('GridListings', () => {
  it('renders children', () => {
    render(<GridListings>Listing</GridListings>);
    expect(screen.getByText('Listing')).toBeInTheDocument();
  });
});
