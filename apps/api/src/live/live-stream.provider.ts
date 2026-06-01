export type LiveStreamTokens = {
  token: string;
  roomName: string;
  livekitUrl: string;
};

export type HlsPlayback = {
  playbackUrl: string | null;
};

export interface LiveStreamProvider {
  createRoom(roomName: string): Promise<void>;
  getHostToken(roomName: string, identity: string): Promise<LiveStreamTokens>;
  getViewerToken(roomName: string, identity: string): Promise<LiveStreamTokens>;
  getHlsPlaybackUrl(roomName: string): Promise<HlsPlayback>;
}
