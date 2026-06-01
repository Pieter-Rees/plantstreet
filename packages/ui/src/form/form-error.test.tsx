import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FormError } from './form-error';

describe('FormError', () => {
  it('renders error text', () => {
    render(<FormError>Invalid credentials</FormError>);
    expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
  });

  it('renders nothing when empty', () => {
    const { container } = render(<FormError />);
    expect(container).toBeEmptyDOMElement();
  });
});
