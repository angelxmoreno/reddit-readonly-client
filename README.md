# Reddit Read-Only Client

A comprehensive TypeScript Reddit client for accessing public Reddit data with configurable caching, rate limiting, and full type safety.

[![npm version](https://badge.fury.io/js/reddit-readonly-client.svg)](https://badge.fury.io/js/reddit-readonly-client)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## Features

- 🚀 **Comprehensive API Coverage** - Support for 21+ Reddit JSON endpoints
- 🔒 **Type-Safe** - Full Zod v4 schema validation for all responses
- 🗄️ **Cache Backend Agnostic** - Bring your own cache via keyvhq adapters
- ⚡ **Configurable Rate Limiting** - Token bucket algorithm with customizable limits
- 📦 **Modern Package** - ESM + CJS builds, Node.js 18+, TypeScript support
- 🔍 **No Authentication Required** - Access public Reddit data without API keys
- ✨ **Zero Dependencies** for caching backends - Choose what you need

## Installation

```bash
npm install reddit-readonly-client

# Choose your cache adapter (optional)
npm install @keyvhq/memory    # In-memory cache
npm install @keyvhq/redis     # Redis cache
npm install @keyvhq/lru       # LRU cache
# ... or any other keyvhq adapter
```

## Quick Start

```typescript
import { RedditClient } from 'reddit-readonly-client';

// Basic client without caching
const client = new RedditClient();

// Get posts from a subreddit
const posts = await client.getSubreddit('javascript');
console.log(posts.data.children[0].data.title);
```

## Configuration

### With Caching

```typescript
import { RedditClient } from 'reddit-readonly-client';
import { memory } from '@keyvhq/memory';

const client = new RedditClient({
  cache: {
    store: memory(),        // keyvhq store instance
    ttl: 300,              // Cache TTL in seconds (default: 300)
    enabled: true,         // Enable/disable caching (default: true)
    keyPrefix: 'reddit:'   // Cache key prefix (default: 'reddit-client:')
  },
  rateLimit: {
    requestsPerMinute: 60, // Requests per minute (default: 60)
    burstSize: 10         // Burst size (default: 10)
  },
  userAgent: 'my-app/1.0.0', // Custom user agent
  timeout: 30000           // Request timeout in ms (default: 30000)
});
```

### Cache Adapters

The client supports any keyvhq-compatible cache adapter:

```typescript
// In-memory cache
import { memory } from '@keyvhq/memory';
const store = memory();

// Redis cache
import { redis } from '@keyvhq/redis';
const store = redis({ host: 'localhost', port: 6379 });

// LRU cache
import { lru } from '@keyvhq/lru';
const store = lru({ max: 1000 });

// No cache
const client = new RedditClient({
  cache: { enabled: false }
});
```

## API Reference

### Subreddit Methods

```typescript
// Get default subreddit listing (hot)
await client.getSubreddit('javascript');

// Get hot posts
await client.getSubredditHot('javascript');

// Get new posts
await client.getSubredditNew('javascript');

// Get top posts with time range
await client.getSubredditTop('javascript', 'week');
// Time ranges: 'hour' | 'day' | 'week' | 'month' | 'year' | 'all'

// Get rising posts
await client.getSubredditRising('javascript');

// With pagination
await client.getSubreddit('javascript', {
  limit: 25,
  after: 't3_abc123'
});
```

### Posts & Comments

```typescript
// Get post with comments
await client.getPost('AskReddit', 'postid', 'optional-title');

// Get only comments
await client.getComments('AskReddit', 'postid', 'optional-title', {
  sort: 'top',     // 'confidence' | 'top' | 'new' | 'controversial' | 'old' | 'random' | 'qa' | 'live'
  depth: 5,        // Comment depth limit
  context: 3       // Context comments
});
```

### User Content

```typescript
// Get user overview (posts + comments)
await client.getUserOverview('username');

// Get user submitted posts
await client.getUserSubmitted('username');

// Get user comments
await client.getUserComments('username');

// Get user profile
await client.getUserProfile('username');
```

### Search

```typescript
// Global search
await client.search('react native', {
  sort: 'relevance', // 'relevance' | 'hot' | 'top' | 'new' | 'comments'
  time: 'week',      // 'hour' | 'day' | 'week' | 'month' | 'year' | 'all'
  type: 'link'       // 'link' | 'comment' | 'sr' | 'user'
});

// Subreddit-specific search
await client.searchSubreddit('javascript', 'react hooks');
```

### Popular & All

```typescript
// Get popular posts
await client.getPopular('hot');

// Get r/all posts
await client.getAll('top');
```

### Multireddits

Multireddits are user-created collections of subreddits that can be viewed as a single feed:

```typescript
// Get multireddit posts (e.g., a "Tech News" collection)
await client.getMultireddit('username', 'technews');

// Example: User "johndoe" created a multireddit called "programming"
// containing r/javascript, r/typescript, r/react
await client.getMultireddit('johndoe', 'programming');
```

## Supported Endpoints

| Category | Endpoint | Method | Response Schema |
|----------|----------|--------|----------------|
| **Subreddits** | `/r/{subreddit}.json` | `getSubreddit()` | `SubredditListing` |
| | `/r/{subreddit}/hot.json` | `getSubredditHot()` | `SubredditListing` |
| | `/r/{subreddit}/new.json` | `getSubredditNew()` | `SubredditListing` |
| | `/r/{subreddit}/top.json?t={time}` | `getSubredditTop()` | `SubredditListing` |
| | `/r/{subreddit}/rising.json` | `getSubredditRising()` | `SubredditListing` |
| **Posts & Comments** | `/r/{subreddit}/comments/{id}/{title}.json` | `getPost()` | `PostWithComments` |
| | `/r/{subreddit}/comments/{id}.json` | `getComments()` | `CommentListing` |
| **Users** | `/user/{username}.json` | `getUserOverview()` | `UserContentListing` |
| | `/user/{username}/submitted.json` | `getUserSubmitted()` | `UserContentListing` |
| | `/user/{username}/comments.json` | `getUserComments()` | `UserContentListing` |
| | `/user/{username}/about.json` | `getUserProfile()` | `UserProfile` |
| **Search** | `/search.json?q={query}` | `search()` | `SearchResults` |
| | `/r/{subreddit}/search.json?q={query}` | `searchSubreddit()` | `SearchResults` |
| **Popular** | `/r/popular.json` | `getPopular()` | `SubredditListing` |
| | `/r/all.json` | `getAll()` | `SubredditListing` |
| **Multireddits** | `/user/{user}/m/{multi}.json` | `getMultireddit()` | `SubredditListing` |

## Type Safety

All responses are fully typed with Zod v4 schemas:

```typescript
import type {
  SubredditListing,
  Post,
  Comment,
  UserProfile,
  SubredditInfo,
  SearchResults
} from 'reddit-readonly-client';

const posts: SubredditListing = await client.getSubreddit('javascript');
const post: Post = posts.data.children[0];

// Full IntelliSense support
console.log(post.data.title);        // string
console.log(post.data.score);        // number
console.log(post.data.created_utc);  // number

// Search results can contain posts or subreddit info
const searchResults: SearchResults = await client.search('programming');
// Type narrowing with discriminated unions
searchResults.data.children.forEach(item => {
  if (item.kind === 't3') {
    console.log(item.data.title); // Post title
  } else if (item.kind === 't5') {
    console.log(item.data.display_name); // Subreddit name
  }
});
```

## Error Handling

```typescript
import {
  RedditApiError,
  NetworkError,
  ValidationError,
  RateLimitError
} from 'reddit-readonly-client';

try {
  const posts = await client.getSubreddit('nonexistent');
} catch (error) {
  if (error instanceof RedditApiError) {
    console.log(`Reddit API error: ${error.message} (${error.status})`);
  } else if (error instanceof NetworkError) {
    console.log(`Network error: ${error.message}`);
  } else if (error instanceof ValidationError) {
    console.log(`Invalid response format: ${error.message}`);
  } else if (error instanceof RateLimitError) {
    console.log(`Rate limit exceeded: ${error.message}`);
  }
}
```

## Rate Limiting

The client uses a token bucket algorithm for rate limiting:

```typescript
const client = new RedditClient({
  rateLimit: {
    requestsPerMinute: 60, // Allow 60 requests per minute
    burstSize: 10         // Allow bursts of up to 10 requests
  }
});

// Check rate limit status
console.log(`Tokens remaining: ${client.rateLimiter.getRemainingTokens()}`);
console.log(`Time until next token: ${client.rateLimiter.getTimeUntilNextToken()}ms`);
```

## Development

### Building from Source

```bash
# Clone the repository
git clone https://github.com/your-username/reddit-readonly-client.git
cd reddit-readonly-client

# Install dependencies
bun install

# Build the project
bun run build

# Run tests
bun test

# Watch mode for tests
bun run test:watch
```

### Project Structure

```
src/
├── client/           # Main RedditClient class
├── cache/           # Cache abstraction layer
├── rate-limit/      # Rate limiting implementation
├── schemas/         # Zod v4 schemas for Reddit API
├── utils/          # HTTP client and utilities
└── index.ts        # Main exports

tests/              # Bun test suite
```

### Running Tests

```bash
# Run all tests
bun test

# Watch mode
bun run test:watch

# Build and test
bun run check
```

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes and add tests
4. Run the test suite: `bun test`
5. Build the project: `bun run build`
6. Commit your changes: `git commit -am 'Add my feature'`
7. Push to the branch: `git push origin feature/my-feature`
8. Submit a pull request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Built with [Bun](https://bun.com) for fast TypeScript development
- Uses [Zod v4](https://zod.dev) for runtime type validation
- Cache abstraction powered by [keyvhq](https://github.com/microlinkhq/keyvhq)
- Inspired by Reddit's public JSON API accessibility

## Frequently Asked Questions

### Q: Do I need a Reddit API key?
A: No! This client only accesses public Reddit data available through their JSON endpoints.

### Q: Can I use this for private subreddits?
A: No, this client only works with public Reddit data. Private subreddits require authentication.

### Q: What caching backends are supported?
A: Any keyvhq-compatible adapter including memory, Redis, MongoDB, SQLite, LRU, and more.

### Q: How do I handle rate limiting?
A: The client automatically handles rate limiting using a token bucket algorithm. Configure the limits in the constructor.

### Q: Can I use this in the browser?
A: Yes, but be aware of CORS limitations. Reddit's API doesn't allow browser requests from other domains.

### Q: Is retry logic built-in?
A: Not in v1.0. Rate limiting prevents most errors, but retry logic may be added in future versions.
