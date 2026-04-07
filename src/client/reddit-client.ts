import { z } from 'zod';
import { RateLimiter, type RateLimitConfig } from '../rate-limit/rate-limiter.js';
import { CacheLayer, type CacheConfig } from '../cache/cache-layer.js';
import { HttpClient } from '../utils/http-client.js';
import {
  SubredditListingSchema,
  PostWithCommentsSchema,
  UserProfileSchema,
  UserContentListingSchema,
  SearchResultSchema,
} from '../schemas/index.js';
import {
  RedditApiError,
  NetworkError,
  ValidationError,
  type RedditClientConfig,
  type PaginationOptions,
  type CommentOptions,
  type SearchOptions,
  type SortType,
  type TopTimeRange,
} from './types.js';
import type {
  SubredditListing,
  PostWithComments,
  CommentListing,
  UserProfile,
  UserContentListing,
  SearchResults,
} from '../schemas/index.js';

const DEFAULT_RATE_LIMIT_CONFIG: RateLimitConfig = {
  requestsPerMinute: 60,
  burstSize: 10,
};

const DEFAULT_CACHE_CONFIG: Omit<CacheConfig, 'store'> & { store?: CacheConfig['store'] } = {
  store: undefined,
  ttl: 300,
  enabled: true,
  keyPrefix: 'reddit-client:',
};

const DEFAULT_USER_AGENT = 'reddit-readonly-client/1.0.0';
const DEFAULT_TIMEOUT = 30000;

/**
 * Client for Reddit's unauthenticated public JSON endpoints.
 *
 * @remarks
 * Responses are validated with Zod before they are returned, and optional
 * caching plus token-bucket rate limiting are applied consistently across
 * supported endpoints.
 *
 * @example
 * ```ts
 * const client = new RedditClient();
 * const listing = await client.getSubreddit('javascript', { limit: 10 });
 * ```
 */
export class RedditClient {
  protected readonly rateLimiter: RateLimiter;
  protected readonly cache: CacheLayer;
  protected readonly http: HttpClient;
  protected readonly baseUrl = 'https://www.reddit.com';

  /**
   * @param config - Optional client configuration overrides.
   */
  constructor(config: RedditClientConfig = {}) {
    const rateLimitConfig = {
      ...DEFAULT_RATE_LIMIT_CONFIG,
      ...config.rateLimit,
    };

    const cacheConfig = {
      ...DEFAULT_CACHE_CONFIG,
      ...config.cache,
    };

    this.rateLimiter = new RateLimiter(rateLimitConfig);
    this.cache = new CacheLayer(cacheConfig);
    this.http = new HttpClient({
      userAgent: config.userAgent || DEFAULT_USER_AGENT,
      timeout: config.timeout || DEFAULT_TIMEOUT,
    });
  }

  /**
   * Fetches the default listing for a subreddit.
   *
   * @param name - Subreddit name without the `r/` prefix.
   * @param options - Pagination options forwarded to Reddit.
   * @returns A validated listing of posts.
   */
  async getSubreddit(name: string, options: PaginationOptions = {}): Promise<SubredditListing> {
    return this.getSubredditWithSort(name, undefined, options);
  }

  /**
   * Fetches the hot listing for a subreddit.
   *
   * @param name - Subreddit name without the `r/` prefix.
   * @param options - Pagination options forwarded to Reddit.
   * @returns A validated listing of hot posts.
   */
  async getSubredditHot(name: string, options: PaginationOptions = {}): Promise<SubredditListing> {
    return this.getSubredditWithSort(name, 'hot', options);
  }

  /**
   * Fetches the new listing for a subreddit.
   *
   * @param name - Subreddit name without the `r/` prefix.
   * @param options - Pagination options forwarded to Reddit.
   * @returns A validated listing of new posts.
   */
  async getSubredditNew(name: string, options: PaginationOptions = {}): Promise<SubredditListing> {
    return this.getSubredditWithSort(name, 'new', options);
  }

  /**
   * Fetches top posts for a subreddit.
   *
   * @param name - Subreddit name without the `r/` prefix.
   * @param timeRange - Reddit top-listing time window.
   * @param options - Pagination options forwarded to Reddit.
   * @returns A validated listing of top posts.
   */
  async getSubredditTop(
    name: string,
    timeRange: TopTimeRange = 'day',
    options: PaginationOptions = {}
  ): Promise<SubredditListing> {
    const params = new URLSearchParams();
    params.set('t', timeRange);
    this.addPaginationParams(params, options);

    const url = `${this.baseUrl}/r/${name}/top.json?${params.toString()}`;
    const cacheKey = `subreddit:${name}:top:${timeRange}:${params.toString()}`;

    return this.fetchAndValidate(url, cacheKey, SubredditListingSchema);
  }

  /**
   * Fetches the rising listing for a subreddit.
   *
   * @param name - Subreddit name without the `r/` prefix.
   * @param options - Pagination options forwarded to Reddit.
   * @returns A validated listing of rising posts.
   */
  async getSubredditRising(name: string, options: PaginationOptions = {}): Promise<SubredditListing> {
    return this.getSubredditWithSort(name, 'rising', options);
  }

  /**
   * Fetches a post and its comment listing in a single request.
   *
   * @param subreddit - Subreddit name without the `r/` prefix.
   * @param postId - Base36 Reddit post identifier.
   * @param title - Optional post slug used by Reddit comment URLs.
   * @returns A tuple containing the post listing and validated comment listing.
   */
  async getPost(subreddit: string, postId: string, title?: string): Promise<PostWithComments> {
    const titlePart = title ? `/${title}` : '';
    const url = `${this.baseUrl}/r/${subreddit}/comments/${postId}${titlePart}.json`;
    const cacheKey = `post:${subreddit}:${postId}`;

    return this.fetchAndValidate(url, cacheKey, PostWithCommentsSchema);
  }

  /**
   * Fetches only the comment listing for a post.
   *
   * @param subreddit - Subreddit name without the `r/` prefix.
   * @param postId - Base36 Reddit post identifier.
   * @param title - Optional post slug used by Reddit comment URLs.
   * @param options - Comment listing query parameters.
   * @returns A validated listing of comments and `more` placeholders.
   */
  async getComments(
    subreddit: string,
    postId: string,
    title?: string,
    options: CommentOptions = {}
  ): Promise<CommentListing> {
    const params = new URLSearchParams();
    if (options.sort) params.set('sort', options.sort);
    if (options.depth) params.set('depth', options.depth.toString());
    if (options.context) params.set('context', options.context.toString());
    this.addPaginationParams(params, options);

    const titlePart = title ? `/${title}` : '';
    const url = `${this.baseUrl}/r/${subreddit}/comments/${postId}${titlePart}.json?${params.toString()}`;
    const cacheKey = `comments:${subreddit}:${postId}:${params.toString()}`;

    const response = await this.fetchAndValidate(url, cacheKey, PostWithCommentsSchema);
    return response[1] as CommentListing;
  }

  /**
   * Fetches a user's overview feed.
   *
   * @param username - Reddit username without the `u/` prefix.
   * @param options - Pagination options forwarded to Reddit.
   * @returns A validated mixed listing of posts and comments.
   */
  async getUserOverview(username: string, options: PaginationOptions = {}): Promise<UserContentListing> {
    return this.getUserContent(username, 'overview', options);
  }

  /**
   * Fetches posts submitted by a user.
   *
   * @param username - Reddit username without the `u/` prefix.
   * @param options - Pagination options forwarded to Reddit.
   * @returns A validated user content listing.
   */
  async getUserSubmitted(username: string, options: PaginationOptions = {}): Promise<UserContentListing> {
    return this.getUserContent(username, 'submitted', options);
  }

  /**
   * Fetches comments authored by a user.
   *
   * @param username - Reddit username without the `u/` prefix.
   * @param options - Pagination options forwarded to Reddit.
   * @returns A validated user content listing.
   */
  async getUserComments(username: string, options: PaginationOptions = {}): Promise<UserContentListing> {
    return this.getUserContent(username, 'comments', options);
  }

  /**
   * Fetches public profile data for a user.
   *
   * @param username - Reddit username without the `u/` prefix.
   * @returns A validated user profile payload.
   */
  async getUserProfile(username: string): Promise<UserProfile> {
    const url = `${this.baseUrl}/user/${username}/about.json`;
    const cacheKey = `user:profile:${username}`;

    return this.fetchAndValidate(url, cacheKey, UserProfileSchema);
  }

  /**
   * Executes a global Reddit search.
   *
   * @param query - Search query string.
   * @param options - Search parameters such as sort, type, and pagination.
   * @returns A validated listing of search results.
   */
  async search(query: string, options: SearchOptions = {}): Promise<SearchResults> {
    const params = new URLSearchParams();
    params.set('q', query);
    if (options.sort) params.set('sort', options.sort);
    if (options.time) params.set('t', options.time);
    if (options.type) params.set('type', options.type);
    if (options.restrictSr) params.set('restrict_sr', 'on');
    this.addPaginationParams(params, options);

    const url = `${this.baseUrl}/search.json?${params.toString()}`;
    const cacheKey = `search:${query}:${params.toString()}`;

    return this.fetchAndValidate(url, cacheKey, SearchResultSchema);
  }

  /**
   * Executes a search scoped to a single subreddit.
   *
   * @param subreddit - Subreddit name without the `r/` prefix.
   * @param query - Search query string.
   * @param options - Search parameters such as sort, type, and pagination.
   * @returns A validated listing of search results.
   */
  async searchSubreddit(subreddit: string, query: string, options: SearchOptions = {}): Promise<SearchResults> {
    const params = new URLSearchParams();
    params.set('q', query);
    params.set('restrict_sr', 'on');
    if (options.sort) params.set('sort', options.sort);
    if (options.time) params.set('t', options.time);
    if (options.type) params.set('type', options.type);
    this.addPaginationParams(params, options);

    const url = `${this.baseUrl}/r/${subreddit}/search.json?${params.toString()}`;
    const cacheKey = `search:${subreddit}:${query}:${params.toString()}`;

    return this.fetchAndValidate(url, cacheKey, SearchResultSchema);
  }

  /**
   * Fetches posts from `r/popular`.
   *
   * @param sort - Listing sort to request.
   * @param options - Pagination options forwarded to Reddit.
   * @returns A validated listing of posts.
   */
  async getPopular(sort: SortType = 'hot', options: PaginationOptions = {}): Promise<SubredditListing> {
    return this.getSubredditWithSort('popular', sort, options);
  }

  /**
   * Fetches posts from `r/all`.
   *
   * @param sort - Listing sort to request.
   * @param options - Pagination options forwarded to Reddit.
   * @returns A validated listing of posts.
   */
  async getAll(sort: SortType = 'hot', options: PaginationOptions = {}): Promise<SubredditListing> {
    return this.getSubredditWithSort('all', sort, options);
  }

  /**
   * Fetches posts from a user-created multireddit.
   *
   * @param user - Owner of the multireddit.
   * @param multiName - Multireddit name.
   * @param options - Pagination options forwarded to Reddit.
   * @returns A validated listing of posts.
   */
  async getMultireddit(user: string, multiName: string, options: PaginationOptions = {}): Promise<SubredditListing> {
    const params = new URLSearchParams();
    this.addPaginationParams(params, options);

    const url = `${this.baseUrl}/user/${user}/m/${multiName}.json?${params.toString()}`;
    const cacheKey = `multireddit:${user}:${multiName}:${params.toString()}`;

    return this.fetchAndValidate(url, cacheKey, SubredditListingSchema);
  }

  protected async getSubredditWithSort(
    name: string,
    sort: SortType | undefined,
    options: PaginationOptions
  ): Promise<SubredditListing> {
    const params = new URLSearchParams();
    this.addPaginationParams(params, options);

    const sortPath = sort ? `/${sort}` : '';
    const url = `${this.baseUrl}/r/${name}${sortPath}.json?${params.toString()}`;
    const cacheKey = `subreddit:${name}:${sort || 'default'}:${params.toString()}`;

    return this.fetchAndValidate(url, cacheKey, SubredditListingSchema);
  }

  protected async getUserContent(
    username: string,
    type: 'overview' | 'submitted' | 'comments',
    options: PaginationOptions
  ): Promise<UserContentListing> {
    const params = new URLSearchParams();
    this.addPaginationParams(params, options);

    const typePath = type === 'overview' ? '' : `/${type}`;
    const url = `${this.baseUrl}/user/${username}${typePath}.json?${params.toString()}`;
    const cacheKey = `user:${type}:${username}:${params.toString()}`;

    return this.fetchAndValidate(url, cacheKey, UserContentListingSchema);
  }

  protected async fetchAndValidate<T>(
    url: string,
    cacheKey: string,
    schema: z.ZodSchema<T>
  ): Promise<T> {
    const cached = await this.cache.get<T>(cacheKey);
    if (cached) {
      return cached;
    }

    await this.rateLimiter.waitForToken();

    try {
      const data = await this.http.get<unknown>(url);

      const result = schema.parse(data);
      await this.cache.set(cacheKey, result);

      return result;
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new ValidationError('Failed to validate Reddit API response', error);
      }
      if (error instanceof Error) {
        if (error.message.includes('HTTP')) {
          const match = error.message.match(/HTTP (\d+): (.+)/);
          if (match) {
            const statusText = match[2] || 'Unknown error';
            const statusCode = match[1] ? parseInt(match[1], 10) : 500;
            throw new RedditApiError(
              `Reddit API error: ${statusText}`,
              statusCode,
              statusText
            );
          }
        }
        throw new NetworkError(`Network error: ${error.message}`, error);
      }
      throw error;
    }
  }

  protected addPaginationParams(params: URLSearchParams, options: PaginationOptions): void {
    if (options.limit) params.set('limit', options.limit.toString());
    if (options.before) params.set('before', options.before);
    if (options.after) params.set('after', options.after);
    if (options.count) params.set('count', options.count.toString());
  }

}
