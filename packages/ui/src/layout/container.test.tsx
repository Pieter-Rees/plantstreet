import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Container } from './container';

describe('Container', () => {
  it('renders children', () => {
    render(<Container>Page body</Container>);
    expect(screen.getByText('Page body')).toBeInTheDocument();
  });
});
