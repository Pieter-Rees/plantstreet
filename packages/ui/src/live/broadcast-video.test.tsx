import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BroadcastVideo } from './broadcast-video';

describe('BroadcastVideo', () => {
  it('renders a video element', () => {
    render(<BroadcastVideo data-testid="broadcast-video" />);
    expect(screen.getByTestId('broadcast-video').tagName).toBe('VIDEO');
  });
});
