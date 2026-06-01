import { Logger } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, WebSocket } from 'ws';
import { RealtimeService } from './realtime.service';

type ClientState = {
  showId?: string;
  userId?: string;
  unsubscribe?: () => void;
};

@WebSocketGateway({ path: '/realtime' })
export class RealtimeGateway implements OnGatewayConnection {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(RealtimeGateway.name);
  private clientState = new WeakMap<WebSocket, ClientState>();

  constructor(private realtimeService: RealtimeService) {}

  handleConnection(client: WebSocket) {
    this.clientState.set(client, {});
  }

  @SubscribeMessage('join_show')
  async joinShow(
    @ConnectedSocket() client: WebSocket,
    @MessageBody() data: { showId: string; userId: string },
  ) {
    const state = this.clientState.get(client) ?? {};
    if (state.unsubscribe) {
      state.unsubscribe();
    }
    state.showId = data.showId;
    state.userId = data.userId;
    await this.realtimeService.joinShow(data.showId, data.userId);
    state.unsubscribe = this.realtimeService.subscribeToShow(data.showId, (message) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
    this.clientState.set(client, state);
    const history = await this.realtimeService.getChatHistory(data.showId);
    client.send(JSON.stringify({ type: 'chat_history', payload: history.reverse() }));
    return { ok: true };
  }

  @SubscribeMessage('leave_show')
  async leaveShow(@ConnectedSocket() client: WebSocket) {
    const state = this.clientState.get(client);
    if (state?.showId) {
      await this.realtimeService.leaveShow(state.showId);
    }
    if (state?.unsubscribe) {
      state.unsubscribe();
    }
    this.clientState.set(client, {});
    return { ok: true };
  }

  @SubscribeMessage('chat_message')
  async chatMessage(
    @ConnectedSocket() client: WebSocket,
    @MessageBody() data: { userId: string; liveShowId: string; body: string },
  ) {
    try {
      return await this.realtimeService.postChatMessage(data.userId, {
        liveShowId: data.liveShowId,
        body: data.body,
      });
    } catch (error) {
      this.logger.warn(`Chat message failed: ${error}`);
      return { error: 'Invalid message' };
    }
  }
}
