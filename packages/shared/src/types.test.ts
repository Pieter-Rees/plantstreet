import { describe, expect, it } from 'vitest';
import type { ApiError, PaginatedResponse } from './types';

describe('shared types', () => {
  it('models api errors', () => {
    const error: ApiError = { message: 'Not found', code: '404' };
    expect(error.message).toBe('Not found');
  });

  it('models paginated responses', () => {
    const page: PaginatedResponse<{ id: string }> = {
      items: [{ id: '1' }],
      total: 1,
      page: 1,
      pageSize: 20,
    };
    expect(page.items).toHaveLength(1);
  });
});
