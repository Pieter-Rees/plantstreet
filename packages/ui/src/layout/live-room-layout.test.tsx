import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LiveRoomLayout } from './live-room-layout';

describe('LiveRoomLayout', () => {
  it('renders main and sidebar', () => {
    render(<LiveRoomLayout main={<p>Main</p>} sidebar={<p>Sidebar</p>} />);
    expect(screen.getByText('Main')).toBeInTheDocument();
    expect(screen.getByText('Sidebar')).toBeInTheDocument();
  });
});
