import type { Store } from '@keyvhq/core';

/**
 * Configuration for constructing the main Reddit client.
 */
export interface RedditClientConfig {
  /** Rate-limiter settings applied before outbound requests are made. */
  rateLimit?: {
    /** Sustained request allowance per minute. */
    requestsPerMinute?: number;
    /** Maximum number of requests that may be spent immediately. */
    burstSize?: number;
  };
  /** Optional caching settings for validated Reddit responses. */
  cache?: {
    /** Keyv-compatible store implementation used for persistence. */
    store?: Store<unknown>;
    /** Time to live in seconds for cached entries. */
    ttl?: number;
    /** Enables or disables caching without removing the cache config. */
    enabled?: boolean;
    /** Prefix applied to every generated cache key. */
    keyPrefix?: string;
  };
  /** Custom user agent sent with every request. */
  userAgent?: string;
  /** Request timeout in milliseconds. */
  timeout?: number;
}

/**
 * Shared pagination options supported by Reddit listing endpoints.
 */
export interface PaginationOptions {
  /** Maximum number of items to return. */
  limit?: number;
  /** Cursor used to page backward through a listing. */
  before?: string;
  /** Cursor used to page forward through a listing. */
  after?: string;
  /** Number of items already seen by Reddit's pagination logic. */
  count?: number;
}

/**
 * Extra query parameters accepted by comment listing endpoints.
 */
export interface CommentOptions extends PaginationOptions {
  /** Comment sort order requested from Reddit. */
  sort?: 'confidence' | 'top' | 'new' | 'controversial' | 'old' | 'random' | 'qa' | 'live';
  /** Maximum reply depth to include. */
  depth?: number;
  /** Number of parent comments to include for context. */
  context?: number;
}

/**
 * Query parameters accepted by global and subreddit search endpoints.
 */
export interface SearchOptions extends PaginationOptions {
  /** Search result sort order. */
  sort?: 'relevance' | 'hot' | 'top' | 'new' | 'comments';
  /** Time window used by supported search sorts. */
  time?: 'hour' | 'day' | 'week' | 'month' | 'year' | 'all';
  /** Result type to request from Reddit search. */
  type?: 'link' | 'comment' | 'sr' | 'user';
  /** Restricts results to the current subreddit when supported. */
  restrictSr?: boolean;
}

/** Listing sorts supported by subreddit-like endpoints. */
export type SortType = 'hot' | 'new' | 'top' | 'rising' | 'best';
/** Time-range values accepted by top-post listings. */
export type TopTimeRange = 'hour' | 'day' | 'week' | 'month' | 'year' | 'all';

/**
 * Error thrown when Reddit responds with a non-success status code.
 */
export class RedditApiError extends Error {
  /**
   * @param message - Human-readable error summary.
   * @param status - HTTP status code returned by Reddit.
   * @param statusText - HTTP status text returned by Reddit.
   */
  constructor(
    message: string,
    public readonly status?: number,
    public readonly statusText?: string
  ) {
    super(message);
    this.name = 'RedditApiError';
  }
}

/**
 * Error thrown when the client cannot satisfy local rate-limit rules.
 */
export class RateLimitError extends Error {
  /**
   * @param message - Error summary.
   */
  constructor(message: string) {
    super(message);
    this.name = 'RateLimitError';
  }
}

/**
 * Error wrapper for cache-layer failures.
 */
export class CacheError extends Error {
  /**
   * @param message - Error summary.
   * @param cause - Original cache error, if available.
   */
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'CacheError';
  }
}

/**
 * Error thrown when a Reddit payload fails Zod validation.
 */
export class ValidationError extends Error {
  /**
   * @param message - Error summary.
   * @param zodError - Original Zod error object.
   */
  constructor(message: string, public readonly zodError?: unknown) {
    super(message);
    this.name = 'ValidationError';
  }
}

/**
 * Error wrapper for transport-level request failures.
 */
export class NetworkError extends Error {
  /**
   * @param message - Error summary.
   * @param cause - Original network or timeout error.
   */
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'NetworkError';
  }
}
