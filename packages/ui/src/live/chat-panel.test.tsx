import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ChatPanel } from './chat-panel';

describe('ChatPanel', () => {
  it('renders messages and sends chat', () => {
    const onSend = vi.fn();
    render(
      <ChatPanel
        messages={[{ body: 'Hello', user: { displayName: 'Fan' } }]}
        chatInput="Hi"
        onChatInputChange={vi.fn()}
        onSend={onSend}
      />,
    );

    expect(screen.getByText('Fan')).toBeInTheDocument();
    expect(screen.getByText('Hello')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSend).toHaveBeenCalled();
  });

  it('hides composer when read only', () => {
    render(
      <ChatPanel
        messages={[]}
        chatInput=""
        onChatInputChange={vi.fn()}
        onSend={vi.fn()}
        readOnly
      />,
    );

    expect(screen.queryByRole('button', { name: 'Send' })).not.toBeInTheDocument();
  });
});
