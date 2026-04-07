import type { Store } from '@keyvhq/core';

export interface RedditClientConfig {
  rateLimit?: {
    requestsPerMinute?: number;
    burstSize?: number;
  };
  cache?: {
    store?: Store<unknown>;
    ttl?: number;
    enabled?: boolean;
    keyPrefix?: string;
  };
  userAgent?: string;
  timeout?: number;
}

export interface PaginationOptions {
  limit?: number;
  before?: string;
  after?: string;
  count?: number;
}

export interface CommentOptions extends PaginationOptions {
  sort?: 'confidence' | 'top' | 'new' | 'controversial' | 'old' | 'random' | 'qa' | 'live';
  depth?: number;
  context?: number;
}

export interface SearchOptions extends PaginationOptions {
  sort?: 'relevance' | 'hot' | 'top' | 'new' | 'comments';
  time?: 'hour' | 'day' | 'week' | 'month' | 'year' | 'all';
  type?: 'link' | 'comment' | 'sr' | 'user';
  restrictSr?: boolean;
}

export type SortType = 'hot' | 'new' | 'top' | 'rising' | 'best';
export type TopTimeRange = 'hour' | 'day' | 'week' | 'month' | 'year' | 'all';

export class RedditApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
    public readonly statusText?: string
  ) {
    super(message);
    this.name = 'RedditApiError';
  }
}

export class RateLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RateLimitError';
  }
}

export class CacheError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'CacheError';
  }
}

export class ValidationError extends Error {
  constructor(message: string, public readonly zodError?: unknown) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class NetworkError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'NetworkError';
  }
}