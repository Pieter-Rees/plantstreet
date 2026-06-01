import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AUTH_STORAGE_KEY } from './auth-storage';
import { ApiClient, createApiClient, createSessionApiClient } from './client';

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

describe('ApiClient', () => {
  beforeEach(() => {
    vi.stubGlobal('window', {});
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ ok: true }),
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sends Authorization header when token is set', async () => {
    const client = createApiClient('test-token');
    await client.get('/users/me');

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/users/me'),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer test-token',
        }),
      }),
    );
  });

  it('posts JSON body', async () => {
    const client = new ApiClient();
    await client.post('/auth/login', { email: 'a@b.eu', password: 'secret' });

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/login'),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ email: 'a@b.eu', password: 'secret' }),
      }),
    );
  });

  it('throws with API error message on failure', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      statusText: 'Unauthorized',
      json: async () => ({ message: 'Invalid credentials' }),
    } as Response);

    const client = new ApiClient();
    await expect(client.get('/auth/me')).rejects.toThrow('Invalid credentials');
  });

  it('joins array error messages', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      statusText: 'Bad Request',
      json: async () => ({ message: ['email: Invalid email', 'password: Too short'] }),
    } as Response);

    const client = new ApiClient();
    await expect(client.post('/auth/register', {})).rejects.toThrow(
      'email: Invalid email, password: Too short',
    );
  });

  it('setToken updates authorization for subsequent requests', async () => {
    const client = new ApiClient();
    client.setToken('new-token');
    await client.get('/orders/buyer');

    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer new-token',
        }),
      }),
    );
  });

  it('createSessionApiClient reads token from storage on each request', async () => {
    const storage = createStorageMock();
    storage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({
        user: { id: 'u1', email: 'a@b.eu', displayName: 'A', role: 'buyer' },
        accessToken: 'stored-token',
      }),
    );
    vi.stubGlobal('localStorage', storage);

    const client = createSessionApiClient();
    await client.post('/checkout', {
      listingId: 'l1',
      quantity: 1,
      shippingMethod: 'local_pickup',
    });

    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer stored-token',
        }),
      }),
    );
  });

  it('maps generic unauthorized responses to a login prompt', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 401,
      statusText: 'Unauthorized',
      json: async () => ({ message: 'Unauthorized' }),
    } as Response);

    const client = new ApiClient('expired-token');
    await expect(client.post('/checkout', {})).rejects.toThrow('Please log in again');
  });

  it('puts JSON body', async () => {
    const client = new ApiClient();
    await client.put('/catalog/seller/listings/l1', { title: 'Updated' });

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/catalog/seller/listings/l1'),
      expect.objectContaining({
        method: 'PUT',
        body: JSON.stringify({ title: 'Updated' }),
      }),
    );
  });

  it('throws generic error when response json fails', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      statusText: 'Server Error',
      json: async () => {
        throw new Error('invalid json');
      },
    } as Response);

    const client = new ApiClient();
    await expect(client.get('/broken')).rejects.toThrow('Server Error');
  });
});
