'use client';

import type { ReactNode } from 'react';
import { Button } from '../button';
import { Input } from '../input';
import { cn } from '../lib/utils';

export type ChatMessage = {
  body: string;
  user: { displayName: string };
};

export type ChatPanelProps = {
  messages: ChatMessage[];
  chatInput: string;
  onChatInputChange: (value: string) => void;
  onSend: () => void;
  composer?: ReactNode | null;
  readOnly?: boolean;
  className?: string;
};

export function ChatPanel({
  messages,
  chatInput,
  onChatInputChange,
  onSend,
  composer,
  readOnly = false,
  className,
}: ChatPanelProps) {
  const showComposer = !readOnly && composer !== null;
  return (
    <div className={cn('flex flex-col rounded-lg border bg-card', className)}>
      <div className="max-h-96 flex-1 space-y-2 overflow-y-auto p-4">
        {messages.map((message, index) => (
          <div key={index} className="text-sm">
            <strong>{message.user.displayName}:</strong> {message.body}
          </div>
        ))}
      </div>
      {showComposer
        ? (composer ?? (
            <div className="flex gap-2 border-t p-3">
              <Input
                className="flex-1"
                value={chatInput}
                onChange={(event) => onChatInputChange(event.target.value)}
                placeholder="Say something..."
              />
              <Button onClick={onSend}>Send</Button>
            </div>
          ))
        : null}
    </div>
  );
}
