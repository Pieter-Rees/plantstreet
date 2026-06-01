const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? 'ws://localhost:3001';

export function connectLiveSocket(params: {
  showId: string;
  userId: string;
  onMessage: (data: unknown) => void;
}) {
  const socket = new WebSocket(`${WS_URL}/realtime`);
  socket.onopen = () => {
    socket.send(JSON.stringify({ event: 'join_show', data: params }));
  };
  socket.onmessage = (event) => {
    try {
      const parsed = JSON.parse(event.data as string);
      params.onMessage(parsed);
    } catch {
      params.onMessage(event.data);
    }
  };
  return {
    sendChat: (body: string) => {
      socket.send(
        JSON.stringify({
          event: 'chat_message',
          data: { userId: params.userId, liveShowId: params.showId, body },
        }),
      );
    },
    close: () => socket.close(),
  };
}
