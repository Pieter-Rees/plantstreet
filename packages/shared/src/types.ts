import type { LIVE_SHOW_STATUS, ORDER_STATUS, USER_ROLE } from './constants';

export type LiveShowStatus = (typeof LIVE_SHOW_STATUS)[keyof typeof LIVE_SHOW_STATUS];
export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];
export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE];

export type ApiError = {
  message: string;
  code?: string;
};

export type PaginatedResponse<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};
