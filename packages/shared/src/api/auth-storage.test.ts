import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AUTH_STORAGE_KEY,
  clearStoredAuthSession,
  readStoredAccessToken,
  readStoredAuthSession,
  writeStoredAuthSession,
} from './auth-storage';

function createStorageMock() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
}

describe('auth-storage', () => {
  beforeEach(() => {
    vi.stubGlobal('window', {});
    vi.stubGlobal('localStorage', createStorageMock());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns null when session is missing', () => {
    expect(readStoredAuthSession()).toBeNull();
    expect(readStoredAccessToken()).toBeUndefined();
  });

  it('reads a valid stored session', () => {
    writeStoredAuthSession({
      user: {
        id: 'u1',
        email: 'buyer@plantstreet.eu',
        displayName: 'Buyer',
        role: 'buyer',
      },
      accessToken: 'token-123',
    });

    expect(readStoredAccessToken()).toBe('token-123');
    expect(readStoredAuthSession()?.user.displayName).toBe('Buyer');
  });

  it('clears invalid stored sessions', () => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ user: { id: 'u1' } }));

    expect(readStoredAuthSession()).toBeNull();
    expect(localStorage.getItem(AUTH_STORAGE_KEY)).toBeNull();
  });

  it('clears stored auth session', () => {
    writeStoredAuthSession({
      user: {
        id: 'u1',
        email: 'buyer@plantstreet.eu',
        displayName: 'Buyer',
        role: 'buyer',
      },
      accessToken: 'token-123',
    });

    clearStoredAuthSession();
    expect(readStoredAuthSession()).toBeNull();
  });
});
