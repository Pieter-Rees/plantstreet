import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearStoredToken, getApiClient, getStoredToken, setStoredToken } from './api';

vi.mock('expo-secure-store', () => ({
  getItemAsync: vi.fn(),
  setItemAsync: vi.fn(),
  deleteItemAsync: vi.fn(),
}));

import * as SecureStore from 'expo-secure-store';

describe('mobile api helpers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('reads stored token', async () => {
    vi.mocked(SecureStore.getItemAsync).mockResolvedValue('token-abc');
    await expect(getStoredToken()).resolves.toBe('token-abc');
  });

  it('writes and clears token', async () => {
    await setStoredToken('token-abc');
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith('plantstreet_token', 'token-abc');
    await clearStoredToken();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('plantstreet_token');
  });

  it('creates api client with token', async () => {
    vi.mocked(SecureStore.getItemAsync).mockResolvedValue('token-abc');
    const client = await getApiClient();
    expect(client).toBeDefined();
  });
});
