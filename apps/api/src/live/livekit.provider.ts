import { Injectable } from '@nestjs/common';
import { AccessToken, RoomServiceClient } from 'livekit-server-sdk';
import { HlsPlayback, LiveStreamProvider, LiveStreamTokens } from './live-stream.provider';

@Injectable()
export class LiveKitProvider implements LiveStreamProvider {
  private roomService: RoomServiceClient;
  private apiKey: string;
  private apiSecret: string;
  private livekitUrl: string;

  constructor() {
    this.livekitUrl = process.env.LIVEKIT_URL ?? 'ws://localhost:7880';
    this.apiKey = process.env.LIVEKIT_API_KEY ?? 'devkey';
    this.apiSecret = process.env.LIVEKIT_API_SECRET ?? 'secret';
    const httpUrl = this.livekitUrl.replace('ws://', 'http://').replace('wss://', 'https://');
    this.roomService = new RoomServiceClient(httpUrl, this.apiKey, this.apiSecret);
  }

  async createRoom(roomName: string): Promise<void> {
    try {
      await this.roomService.createRoom({ name: roomName, emptyTimeout: 600 });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      if (!message.includes('already exists')) {
        throw error;
      }
    }
  }

  async getHostToken(roomName: string, identity: string): Promise<LiveStreamTokens> {
    return this.buildToken(roomName, identity, true);
  }

  async getViewerToken(roomName: string, identity: string): Promise<LiveStreamTokens> {
    return this.buildToken(roomName, identity, false);
  }

  async getHlsPlaybackUrl(roomName: string): Promise<HlsPlayback> {
    const httpUrl = this.livekitUrl.replace('ws://', 'http://').replace('wss://', 'https://');
    return {
      playbackUrl: `${httpUrl}/hls/${roomName}/index.m3u8`,
    };
  }

  private async buildToken(
    roomName: string,
    identity: string,
    canPublish: boolean,
  ): Promise<LiveStreamTokens> {
    const token = new AccessToken(this.apiKey, this.apiSecret, {
      identity,
      ttl: '6h',
    });
    token.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish,
      canSubscribe: true,
    });
    return {
      token: await token.toJwt(),
      roomName,
      livekitUrl: this.livekitUrl,
    };
  }
}
