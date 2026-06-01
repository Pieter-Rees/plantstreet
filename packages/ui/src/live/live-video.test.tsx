import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LiveVideo } from './live-video';

describe('LiveVideo', () => {
  it('renders a video element', () => {
    render(<LiveVideo data-testid="live-video" />);
    expect(screen.getByTestId('live-video').tagName).toBe('VIDEO');
  });
});
