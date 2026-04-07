import { describe, test, expect, beforeEach, mock } from 'bun:test';
import Keyv from 'keyv';
import { RedditClient } from '../../src/client/reddit-client.js';
import type { SubredditListing } from '../../src/schemas/post.js';

const mockFetch = mock();

describe('RedditClient', () => {
  let client: RedditClient;
  let store: Keyv;

  beforeEach(() => {
    store = new Keyv();
    client = new RedditClient({
      cache: { store, ttl: 300 },
      rateLimit: { requestsPerMinute: 600, burstSize: 10 },
    });

    global.fetch = mockFetch;
    mockFetch.mockReset();
  });

  const mockSubredditResponse: SubredditListing = {
    kind: 'Listing',
    data: {
      modhash: null,
      dist: 25,
      children: [{
        kind: 't3',
        data: {
          id: 'test123',
          title: 'Test Post',
          author: 'testuser',
          score: 100,
          num_comments: 50,
          created_utc: 1234567890,
          subreddit: 'test',
          permalink: '/r/test/comments/test123/test_post/',
          url: 'https://example.com',
          selftext: '',
          selftext_html: null,
          thumbnail: 'default',
          is_self: false,
          domain: 'example.com',
          ups: 100,
          downs: 0,
          upvote_ratio: 0.9,
          over_18: false,
          spoiler: false,
          locked: false,
          stickied: false,
          archived: false,
          hidden: false,
          saved: false,
          clicked: false,
          visited: false,
          quarantine: false,
          distinguished: null,
          edited: false,
          gilded: 0,
          total_awards_received: 0,
          gildings: {},
          all_awardings: [],
          awarders: [],
          media: null,
          secure_media: null,
          approved_at_utc: null,
          approved_by: null,
          banned_at_utc: null,
          banned_by: null,
          created: 1234567890,
          is_created_from_ads_ui: false,
          is_crosspostable: true,
          is_meta: false,
          is_original_content: false,
          is_reddit_media_domain: false,
          is_robot_indexable: true,
          is_video: false,
          likes: null,
          link_flair_background_color: null,
          link_flair_css_class: null,
          link_flair_richtext: [],
          link_flair_template_id: null,
          link_flair_text: null,
          link_flair_text_color: null,
          link_flair_type: 'text',
          media: null,
          media_embed: {},
          media_only: false,
          mod_note: null,
          mod_reason_by: null,
          mod_reason_title: null,
          mod_reports: [],
          name: 't3_test123',
          no_follow: false,
          num_crossposts: 0,
          num_reports: null,
          parent_whitelist_status: null,
          pinned: false,
          post_hint: undefined,
          preview: undefined,
          pwls: null,
          removal_reason: null,
          removed_by: null,
          removed_by_category: null,
          report_reasons: null,
          secure_media: null,
          secure_media_embed: {},
          send_replies: true,
          subreddit_id: 't5_test',
          subreddit_name_prefixed: 'r/test',
          subreddit_subscribers: 1000,
          subreddit_type: 'public',
          suggested_sort: null,
          thumbnail_height: null,
          thumbnail_width: null,
          treatment_tags: [],
          url_overridden_by_dest: undefined,
          user_reports: [],
          view_count: null,
          whitelist_status: null,
          wls: null,
          author_flair_background_color: null,
          author_flair_css_class: null,
          author_flair_richtext: [],
          author_flair_template_id: null,
          author_flair_text: null,
          author_flair_text_color: null,
          author_flair_type: 'text',
          author_fullname: 't2_testuser',
          author_is_blocked: false,
          author_patreon_flair: false,
          author_premium: false,
          can_gild: true,
          can_mod_post: false,
          category: null,
          contest_mode: false,
          content_categories: null,
          discussion_type: null,
          hide_score: false,
          allow_live_comments: false,
          top_awarded_type: null,
        },
      }],
      after: 't3_test123',
      before: null,
    },
  };

  const createMockResponse = (data: unknown) => ({
    ok: true,
    status: 200,
    headers: {
      get: (name: string) => name === 'content-type' ? 'application/json' : null,
    },
    json: async () => data,
  });

  test('should fetch subreddit posts', async () => {
    mockFetch.mockResolvedValueOnce(createMockResponse(mockSubredditResponse));

    const result = await client.getSubreddit('javascript');

    expect(mockFetch).toHaveBeenCalledWith(
      'https://www.reddit.com/r/javascript.json?',
      expect.any(Object)
    );
    expect(result.kind).toBe('Listing');
    expect(result.data.children).toHaveLength(1);
  });

  test('should fetch hot posts', async () => {
    mockFetch.mockResolvedValueOnce(createMockResponse(mockSubredditResponse));

    const result = await client.getSubredditHot('javascript');

    expect(mockFetch).toHaveBeenCalledWith(
      'https://www.reddit.com/r/javascript/hot.json?',
      expect.any(Object)
    );
    expect(result.kind).toBe('Listing');
  });

  test('should fetch top posts with time range', async () => {
    mockFetch.mockResolvedValueOnce(createMockResponse(mockSubredditResponse));

    const result = await client.getSubredditTop('javascript', 'week');

    expect(mockFetch).toHaveBeenCalledWith(
      'https://www.reddit.com/r/javascript/top.json?t=week',
      expect.any(Object)
    );
    expect(result.kind).toBe('Listing');
  });

  test('should handle pagination options', async () => {
    mockFetch.mockResolvedValueOnce(createMockResponse(mockSubredditResponse));

    await client.getSubreddit('javascript', {
      limit: 10,
      after: 't3_abc123',
    });

    expect(mockFetch).toHaveBeenCalledWith(
      'https://www.reddit.com/r/javascript.json?limit=10&after=t3_abc123',
      expect.any(Object)
    );
  });

  test('should use cache for subsequent requests', async () => {
    mockFetch.mockResolvedValueOnce(createMockResponse(mockSubredditResponse));

    await client.getSubreddit('javascript');
    await client.getSubreddit('javascript');

    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  test('should handle search requests', async () => {
    const mockSearchResponse = {
      kind: 'Listing',
      data: {
        modhash: null,
        dist: 1,
        children: [mockSubredditResponse.data.children[0]],
        after: null,
        before: null,
      },
    };

    mockFetch.mockResolvedValueOnce(createMockResponse(mockSearchResponse));

    const result = await client.search('react native', {
      sort: 'relevance',
      time: 'week',
    });

    expect(mockFetch).toHaveBeenCalledWith(
      'https://www.reddit.com/search.json?q=react+native&sort=relevance&t=week',
      expect.any(Object)
    );
    expect(result.kind).toBe('Listing');
  });

  test('should handle network errors', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Network error'));

    expect(async () => {
      await client.getSubreddit('javascript');
    }).toThrow();
  });

  test('should handle HTTP errors', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
      statusText: 'Not Found',
    });

    expect(async () => {
      await client.getSubreddit('nonexistent');
    }).toThrow();
  });

  test('should fetch user content', async () => {
    const mockUserContentResponse = {
      kind: 'Listing',
      data: {
        modhash: null,
        dist: 1,
        children: [mockSubredditResponse.data.children[0]],
        after: null,
        before: null,
      },
    };

    mockFetch.mockResolvedValueOnce(createMockResponse(mockUserContentResponse));

    const result = await client.getUserSubmitted('testuser');

    expect(mockFetch).toHaveBeenCalledWith(
      'https://www.reddit.com/user/testuser/submitted.json?',
      expect.any(Object)
    );
    expect(result.kind).toBe('Listing');
  });
});
