import { beforeAll, describe, expect, test } from 'bun:test';
import { RedditClient } from '../../src/client/reddit-client.js';

const runIntegration = process.env.RUN_INTEGRATION_TESTS === '1';
const integrationTest = runIntegration ? test : test.skip;

describe('RedditClient integration', () => {
  let client: RedditClient;

  beforeAll(() => {
    client = new RedditClient({
      rateLimit: { requestsPerMinute: 600, burstSize: 20 },
      cache: { enabled: false },
      userAgent: 'reddit-readonly-client-integration/1.0.0',
      timeout: 15000,
    });
  });

  integrationTest('fetches a live subreddit listing', async () => {
    const listing = await client.getSubreddit('javascript', { limit: 1 });

    expect(listing.kind).toBe('Listing');
    expect(listing.data.children.length).toBeGreaterThan(0);
    expect(listing.data.children[0]?.kind).toBe('t3');
  });

  integrationTest('fetches a live user profile', async () => {
    const profile = await client.getUserProfile('spez');

    expect(profile.kind).toBe('t2');
    expect(profile.data.name).toBe('spez');
  });

  integrationTest('supports live subreddit and user search result types', async () => {
    const [subredditResults, userResults] = await Promise.all([
      client.search('javascript', { type: 'sr', limit: 1 }),
      client.search('spez', { type: 'user', limit: 1 }),
    ]);

    expect(subredditResults.data.children[0]?.kind).toBe('t5');
    expect(userResults.data.children[0]?.kind).toBe('t2');
  });

  integrationTest('fetches comments for a live post', async () => {
    const listing = await client.getSubreddit('javascript', { limit: 5 });
    const post = listing.data.children.find((child) => child.data.num_comments > 0) ?? listing.data.children[0];

    expect(post).toBeDefined();

    const comments = await client.getComments('javascript', post!.data.id);

    expect(comments.kind).toBe('Listing');
    expect(Array.isArray(comments.data.children)).toBe(true);
  });
});
