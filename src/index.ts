/**
 * Public entry point for the Reddit read-only client package.
 *
 * @remarks
 * Import from this module to access the client, configuration types, errors,
 * and validated response schemas.
 *
 * @packageDocumentation
 */
export { RedditClient } from './client/reddit-client.js';
export type {
  RedditClientConfig,
  PaginationOptions,
  CommentOptions,
  SearchOptions,
  SortType,
  TopTimeRange,
} from './client/types.js';
export {
  RedditApiError,
  RateLimitError,
  CacheError,
  ValidationError,
  NetworkError,
} from './client/types.js';
export * from './schemas/index.js';
export type { SubredditData, SubredditInfo } from './schemas/subreddit.js';
