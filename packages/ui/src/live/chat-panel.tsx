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
    <div
      className={cn(
        'flex flex-col overflow-hidden rounded-2xl border border-border/60 bg-card shadow-card',
        className,
      )}
    >
      <div className="border-b border-border/60 px-4 py-3">
        <p className="text-sm font-semibold text-foreground">Live chat</p>
      </div>
      <div className="max-h-96 flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((message, index) => (
          <div key={index} className="text-sm leading-relaxed">
            <span className="font-semibold text-primary">{message.user.displayName}</span>
            <span className="text-muted-foreground"> · </span>
            <span>{message.body}</span>
          </div>
        ))}
      </div>
      {showComposer
        ? (composer ?? (
            <div className="flex gap-2 border-t border-border/60 bg-surface/50 p-3">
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
