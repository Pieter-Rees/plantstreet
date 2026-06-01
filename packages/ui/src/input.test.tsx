import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Input } from './input';

describe('Input', () => {
  it('renders plain input', () => {
    render(<Input name="email" placeholder="Email" />);
    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
  });

  it('renders label and error', () => {
    render(<Input label="Email" error="Required" name="email" />);
    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('Required')).toBeInTheDocument();
  });

  it('accepts user input', () => {
    render(<Input name="email" />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'buyer@plantstreet.eu' } });
    expect(input).toHaveValue('buyer@plantstreet.eu');
  });
});
