import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PageSection } from './page-section';

describe('PageSection', () => {
  it('renders children', () => {
    render(<PageSection>Hero</PageSection>);
    expect(screen.getByText('Hero')).toBeInTheDocument();
  });
});
