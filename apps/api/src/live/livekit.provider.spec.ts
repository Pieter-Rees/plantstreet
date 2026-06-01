const createRoom = jest.fn();
const toJwt = jest.fn().mockResolvedValue('jwt-token');

jest.mock('livekit-server-sdk', () => ({
  RoomServiceClient: jest.fn().mockImplementation(() => ({ createRoom })),
  AccessToken: jest.fn().mockImplementation(() => ({
    addGrant: jest.fn(),
    toJwt,
  })),
}));

import { LiveKitProvider } from './livekit.provider';

describe('LiveKitProvider', () => {
  let provider: LiveKitProvider;

  beforeEach(() => {
    jest.clearAllMocks();
    provider = new LiveKitProvider();
  });

  it('creates room', async () => {
    createRoom.mockResolvedValue(undefined);
    await provider.createRoom('room-1');
    expect(createRoom).toHaveBeenCalled();
  });

  it('ignores duplicate room errors', async () => {
    createRoom.mockRejectedValue(new Error('room already exists'));
    await expect(provider.createRoom('room-1')).resolves.toBeUndefined();
  });

  it('rethrows unexpected room errors', async () => {
    createRoom.mockRejectedValue(new Error('network down'));
    await expect(provider.createRoom('room-1')).rejects.toThrow('network down');
  });

  it('issues host and viewer tokens', async () => {
    const host = await provider.getHostToken('room-1', 'host-1');
    const viewer = await provider.getViewerToken('room-1', 'viewer-1');
    expect(host.token).toBe('jwt-token');
    expect(viewer.roomName).toBe('room-1');
  });

  it('builds hls playback url', async () => {
    const playback = await provider.getHlsPlaybackUrl('room-1');
    expect(playback.playbackUrl).toContain('room-1');
  });
});
