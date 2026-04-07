import { describe, test, expect } from 'bun:test';
import {
  PostSchema,
  SubredditListingSchema,
  CommentSchema,
  UserProfileSchema,
  UserSearchResultSchema,
} from '../../src/schemas/index.js';

describe('Reddit Schemas', () => {
  test('should validate post data when Reddit omits optional fields', () => {
    const minimalPost = {
      kind: 't3',
      data: {
        id: 'test123',
        name: 't3_test123',
        title: 'Test Post',
        author: 'testuser',
        score: 100,
        num_comments: 50,
        ups: 100,
        downs: 0,
        archived: false,
        created_utc: 1234567890,
        created: 1234567890,
        subreddit: 'test',
        subreddit_id: 't5_test',
        subreddit_name_prefixed: 'r/test',
        subreddit_type: 'public',
        permalink: '/r/test/comments/test123/',
        locked: false,
        preview: undefined,
        author_flair: undefined,
        link_flair: undefined,
      },
    };

    const result = PostSchema.safeParse(minimalPost);
    expect(result.success).toBe(true);
  });

  test('should validate subreddit listing', () => {
    const listing = {
      kind: 'Listing',
      data: {
        modhash: null,
        dist: 1,
        children: [],
        after: null,
        before: null,
      },
    };

    const result = SubredditListingSchema.safeParse(listing);
    expect(result.success).toBe(true);
  });

  test('should validate comment data with nested replies', () => {
    const result = CommentSchema.safeParse({
      kind: 't1',
      data: {
        id: 'c1',
        name: 't1_c1',
        subreddit_id: 't5_test',
        subreddit: 'test',
        author: 'commenter',
        created: 1234567890,
        created_utc: 1234567890,
        parent_id: 't3_test123',
        link_id: 't3_test123',
        score: 10,
        body: 'hello',
        body_html: '<div>hello</div>',
        permalink: '/r/test/comments/test123/comment/c1/',
        subreddit_name_prefixed: 'r/test',
        subreddit_type: 'public',
        archived: false,
        replies: {
          kind: 'Listing',
          data: {
            modhash: null,
            dist: 0,
            children: [],
            after: null,
            before: null,
          },
        },
      },
    });

    expect(result.success).toBe(true);
  });

  test('should validate user search results and relaxed user profile payloads', () => {
    const searchResult = UserSearchResultSchema.safeParse({
      kind: 't2',
      data: {
        id: 'u1',
        name: 'spez',
        is_employee: true,
        is_friend: false,
        verified: true,
        is_gold: false,
        is_mod: true,
        has_verified_email: true,
        icon_img: 'https://example.com/avatar.png',
        hide_from_robots: false,
        link_karma: 100,
        comment_karma: 200,
        pref_show_snoovatar: true,
        is_blocked: false,
        created: 1234567890,
        created_utc: 1234567890,
        snoovatar_img: null,
        snoovatar_size: null,
        accept_followers: true,
        has_subscribed: false,
        subreddit: {
          default_set: true,
          restrict_posting: false,
          free_form_reports: true,
          show_media: true,
          display_name: 'u_spez',
          title: 'spez',
          over_18: false,
          description: 'profile',
          restrict_commenting: false,
          subscribers: 1,
          display_name_prefixed: 'u/spez',
          name: 't5_profile',
          url: '/user/spez/',
          quarantine: false,
          accept_followers: true,
          public_description: 'profile',
          link_flair_enabled: false,
          disable_contributor_requests: false,
          subreddit_type: 'public',
        },
      },
    });

    const profileResult = UserProfileSchema.safeParse({
      kind: 't2',
      data: {
        id: 'u1',
        name: 'spez',
        is_employee: true,
        is_friend: false,
        verified: true,
        is_gold: false,
        is_mod: true,
        has_verified_email: true,
        icon_img: 'https://example.com/avatar.png',
        hide_from_robots: false,
        link_karma: 100,
        comment_karma: 200,
        awardee_karma: 10,
        awarder_karma: 5,
        total_karma: 315,
        pref_show_snoovatar: true,
        is_blocked: false,
        created: 1234567890,
        created_utc: 1234567890,
        snoovatar_img: null,
        snoovatar_size: null,
        accept_followers: true,
        has_subscribed: false,
        subreddit: {
          default_set: true,
          restrict_posting: false,
          free_form_reports: true,
          show_media: true,
          display_name: 'u_spez',
          title: 'spez',
          over_18: false,
          description: 'profile',
          restrict_commenting: false,
          subscribers: 1,
          display_name_prefixed: 'u/spez',
          name: 't5_profile',
          url: '/user/spez/',
          quarantine: false,
          accept_followers: true,
          public_description: 'profile',
          link_flair_enabled: false,
          disable_contributor_requests: false,
          subreddit_type: 'public',
          user_is_banned: null,
          user_is_contributor: null,
          user_is_moderator: null,
          user_is_muted: null,
          user_is_subscriber: null,
        },
      },
    });

    expect(searchResult.success).toBe(true);
    expect(profileResult.success).toBe(true);
  });

  test('should reject invalid post kind', () => {
    const invalidPost = {
      kind: 't1', // Should be 't3' for posts
      data: {
        id: 'test123',
        title: 'Test Post',
      },
    };

    const result = PostSchema.safeParse(invalidPost);
    expect(result.success).toBe(false);
  });

  test('should reject missing required fields', () => {
    const invalidPost = {
      kind: 't3',
      data: {
        // Missing required fields like id, title, etc.
      },
    };

    const result = PostSchema.safeParse(invalidPost);
    expect(result.success).toBe(false);
  });
});
