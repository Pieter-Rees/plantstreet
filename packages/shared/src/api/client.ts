import { readStoredAccessToken } from './auth-storage';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export function formatApiErrorMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== 'object') {
    return fallback;
  }

  const message = (payload as { message?: unknown }).message;
  if (Array.isArray(message)) {
    return message.map(String).join(', ');
  }
  if (typeof message === 'string' && message.length > 0) {
    return message;
  }

  return fallback;
}

export class ApiClient {
  constructor(
    private accessToken?: string,
    private resolveToken?: () => string | undefined,
  ) {}

  setToken(token: string) {
    this.accessToken = token;
  }

  clearToken() {
    this.accessToken = undefined;
  }

  private getActiveToken(): string | undefined {
    return this.resolveToken?.() ?? this.accessToken;
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };
    const token = this.getActiveToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    const response = await fetch(`${API_URL}${path}`, { ...options, headers });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: response.statusText }));
      const message = formatApiErrorMessage(error, response.statusText || 'Request failed');
      if (response.status === 401) {
        throw new Error(message === 'Unauthorized' ? 'Please log in again' : message);
      }
      throw new Error(message);
    }
    return response.json() as Promise<T>;
  }

  get<T>(path: string) {
    return this.request<T>(path);
  }

  post<T>(path: string, body?: unknown) {
    return this.request<T>(path, { method: 'POST', body: JSON.stringify(body) });
  }

  put<T>(path: string, body?: unknown) {
    return this.request<T>(path, { method: 'PUT', body: JSON.stringify(body) });
  }
}

export function createApiClient(token?: string) {
  return new ApiClient(token);
}

/** Web/seller clients — always reads the latest token from storage on each request. */
export function createSessionApiClient() {
  return new ApiClient(undefined, readStoredAccessToken);
}
