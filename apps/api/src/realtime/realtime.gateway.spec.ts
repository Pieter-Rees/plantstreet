import { WebSocket } from 'ws';
import { RealtimeGateway } from './realtime.gateway';
import { RealtimeService } from './realtime.service';

describe('RealtimeGateway', () => {
  let gateway: RealtimeGateway;
  const realtimeService = {
    joinShow: jest.fn(),
    leaveShow: jest.fn(),
    getChatHistory: jest.fn(),
    postChatMessage: jest.fn(),
    subscribeToShow: jest.fn(),
  };

  const createClient = () =>
    ({
      readyState: WebSocket.OPEN,
      send: jest.fn(),
    }) as unknown as WebSocket;

  beforeEach(() => {
    jest.clearAllMocks();
    gateway = new RealtimeGateway(realtimeService as unknown as RealtimeService);
    realtimeService.getChatHistory.mockResolvedValue([]);
    realtimeService.subscribeToShow.mockReturnValue(jest.fn());
  });

  it('tracks new connections', () => {
    gateway.handleConnection(createClient());
    expect(gateway).toBeDefined();
  });

  it('joins show and sends history', async () => {
    const client = createClient();
    gateway.handleConnection(client);
    realtimeService.getChatHistory.mockResolvedValue([{ id: 'm1' }]);

    await gateway.joinShow(client, {
      showId: 'show-1',
      userId: 'u1',
    });

    expect(realtimeService.joinShow).toHaveBeenCalledWith('show-1', 'u1');
    expect(client.send).toHaveBeenCalled();
  });

  it('replaces existing subscription on rejoin', async () => {
    const client = createClient();
    const unsubscribe = jest.fn();
    gateway.handleConnection(client);
    realtimeService.subscribeToShow.mockReturnValueOnce(unsubscribe).mockReturnValueOnce(jest.fn());

    await gateway.joinShow(client, { showId: 'show-1', userId: 'u1' });
    await gateway.joinShow(client, { showId: 'show-2', userId: 'u1' });

    expect(unsubscribe).toHaveBeenCalled();
  });

  it('leaves show', async () => {
    const client = createClient();
    gateway.handleConnection(client);
    await gateway.joinShow(client, { showId: 'show-1', userId: 'u1' });
    await gateway.leaveShow(client);
    expect(realtimeService.leaveShow).toHaveBeenCalled();
  });

  it('posts chat message', async () => {
    realtimeService.postChatMessage.mockResolvedValue({ id: 'm1' });
    const result = await gateway.chatMessage(createClient(), {
      userId: 'u1',
      liveShowId: '00000000-0000-4000-8000-000000000001',
      body: 'Hi',
    });
    expect(result).toEqual({ id: 'm1' });
  });

  it('returns error on invalid chat', async () => {
    realtimeService.postChatMessage.mockRejectedValue(new Error('bad'));
    const result = await gateway.chatMessage(createClient(), {
      userId: 'u1',
      liveShowId: 'bad',
      body: '',
    });
    expect(result).toEqual({ error: 'Invalid message' });
  });

  it('forwards redis messages when socket open', async () => {
    const client = createClient();
    let onMessage: ((data: string) => void) | undefined;
    realtimeService.subscribeToShow.mockImplementation((_showId, handler) => {
      onMessage = handler;
      return jest.fn();
    });

    await gateway.joinShow(client, { showId: 'show-1', userId: 'u1' });
    onMessage?.('{"type":"ping"}');
    expect(client.send).toHaveBeenCalledWith('{"type":"ping"}');
  });
});
