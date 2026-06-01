import { RedisService } from './redis.service';

const quit = jest.fn().mockResolvedValue('OK');
const publish = jest.fn().mockResolvedValue(1);

jest.mock('ioredis', () => {
  return jest.fn().mockImplementation(() => ({
    publish,
    quit,
    duplicate: jest.fn(),
  }));
});

describe('RedisService', () => {
  it('publishes messages', async () => {
    const service = new RedisService();
    await service.publish('live:show-1', '{"type":"ping"}');
    expect(publish).toHaveBeenCalledWith('live:show-1', '{"type":"ping"}');
  });

  it('returns redis client', () => {
    const service = new RedisService();
    expect(service.getClient()).toBeDefined();
  });

  it('quits on destroy', async () => {
    const service = new RedisService();
    await service.onModuleDestroy();
    expect(quit).toHaveBeenCalled();
  });
});
