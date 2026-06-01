import { afterEach, describe, expect, it, vi } from 'vitest';
import { connectLiveSocket } from './realtime';

class MockWebSocket {
  static instances: MockWebSocket[] = [];
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  sent: string[] = [];

  constructor(public url: string) {
    MockWebSocket.instances.push(this);
    queueMicrotask(() => this.onopen?.());
  }

  send(data: string) {
    this.sent.push(data);
  }

  close() {}
}

describe('connectLiveSocket', () => {
  afterEach(() => {
    MockWebSocket.instances = [];
    vi.unstubAllGlobals();
  });

  it('joins show on connect and sends chat', async () => {
    vi.stubGlobal('WebSocket', MockWebSocket as unknown as typeof WebSocket);

    const onMessage = vi.fn();
    const socket = connectLiveSocket({
      showId: 'show-1',
      userId: 'u1',
      onMessage,
    });

    await Promise.resolve();

    const ws = MockWebSocket.instances[0];
    expect(ws.url).toContain('/realtime');
    expect(ws.sent.length).toBeGreaterThan(0);
    expect(ws.sent[0]).toContain('join_show');

    socket.sendChat('Hello live!');
    expect(ws.sent[1]).toContain('chat_message');

    ws.onmessage?.({ data: JSON.stringify({ type: 'ping' }) });
    expect(onMessage).toHaveBeenCalledWith({ type: 'ping' });

    ws.onmessage?.({ data: 'plain-text' });
    expect(onMessage).toHaveBeenCalledWith('plain-text');

    socket.close();
  });
});
