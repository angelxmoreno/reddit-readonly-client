import { z } from 'zod';
import { PostSchema } from './post.js';
import { CommentSchema } from './comment.js';
import { SubredditInfoSchema } from './subreddit.js';

const UserSubredditSchema = z.object({
  default_set: z.boolean(),
  user_is_contributor: z.boolean().nullable().optional(),
  banner_img: z.string().nullable().optional(),
  restrict_posting: z.boolean(),
  user_is_banned: z.boolean().nullable().optional(),
  free_form_reports: z.boolean(),
  community_icon: z.string().nullable().optional(),
  show_media: z.boolean(),
  icon_color: z.string().nullable().optional(),
  user_is_muted: z.boolean().nullable().optional(),
  display_name: z.string(),
  header_img: z.string().nullable().optional(),
  title: z.string(),
  coins: z.number().nullable().optional(),
  previous_names: z.array(z.unknown(), { message: "Invalid array" }).optional(),
  over_18: z.boolean(),
  icon_size: z.array(z.number()).nullable().optional(),
  primary_color: z.string().nullable().optional(),
  icon_img: z.string().optional(),
  description: z.string(),
  allowed_media_in_comments: z.array(z.unknown(), { message: "Invalid array" }).optional(),
  submit_link_label: z.string().nullable().optional(),
  header_size: z.array(z.number()).nullable().optional(),
  restrict_commenting: z.boolean(),
  subscribers: z.number(),
  submit_text_label: z.string().nullable().optional(),
  is_default_icon: z.boolean().optional(),
  link_flair_position: z.string().optional(),
  display_name_prefixed: z.string(),
  key_color: z.string().nullable().optional(),
  name: z.string(),
  is_default_banner: z.boolean().optional(),
  url: z.string(),
  quarantine: z.boolean(),
  banner_size: z.array(z.number()).nullable().optional(),
  user_is_moderator: z.boolean().nullable().optional(),
  accept_followers: z.boolean(),
  public_description: z.string(),
  link_flair_enabled: z.boolean(),
  disable_contributor_requests: z.boolean(),
  subreddit_type: z.string(),
  user_is_subscriber: z.boolean().nullable().optional(),
}).passthrough();

const UserBaseDataSchema = z.object({
  is_employee: z.boolean(),
  is_friend: z.boolean(),
  subreddit: UserSubredditSchema,
  snoovatar_size: z.array(z.number()).nullable(),
  id: z.string(),
  verified: z.boolean(),
  is_gold: z.boolean(),
  is_mod: z.boolean(),
  has_verified_email: z.boolean(),
  icon_img: z.string(),
  hide_from_robots: z.boolean(),
  link_karma: z.number(),
  pref_show_snoovatar: z.boolean(),
  is_blocked: z.boolean(),
  accept_chats: z.boolean(),
  name: z.string(),
  created: z.number(),
  created_utc: z.number(),
  snoovatar_img: z.string().nullable(),
  accept_followers: z.boolean(),
  has_subscribed: z.boolean(),
  accept_pms: z.boolean(),
}).partial({
  accept_chats: true,
  accept_pms: true,
}).passthrough();

/**
 * Schema for full user profile data returned by `/user/{name}/about.json`.
 */
export const UserProfileDataSchema = UserBaseDataSchema.extend({
  awardee_karma: z.number().optional(),
  awarder_karma: z.number().optional(),
  total_karma: z.number().optional(),
  comment_karma: z.number().optional(),
});

/**
 * Schema for a user profile "thing" wrapper.
 */
export const UserProfileSchema = z.object({
  kind: z.literal('t2'),
  data: UserProfileDataSchema,
});

/**
 * Schema for user results returned by Reddit search.
 */
export const UserSearchResultDataSchema = UserBaseDataSchema.extend({
  comment_karma: z.number(),
}).omit({
  accept_chats: true,
  accept_pms: true,
});

/**
 * Schema for a user search-result "thing" wrapper.
 */
export const UserSearchResultSchema = z.object({
  kind: z.literal('t2'),
  data: UserSearchResultDataSchema,
});

/**
 * Schema for user overview, submitted, and comment listings.
 */
export const UserContentListingSchema = z.object({
  kind: z.literal('Listing'),
  data: z.object({
    modhash: z.string().nullable(),
    dist: z.number().nullable(),
    children: z.array(z.union([PostSchema, CommentSchema])),
    after: z.string().nullable(),
    before: z.string().nullable(),
  }),
});

/**
 * Schema for Reddit search listings across supported result kinds.
 */
export const SearchResultSchema = z.object({
  kind: z.literal('Listing'),
  data: z.object({
    modhash: z.string().nullable(),
    dist: z.number().nullable(),
    children: z.array(z.union([PostSchema, CommentSchema, SubredditInfoSchema, UserSearchResultSchema])),
    after: z.string().nullable(),
    before: z.string().nullable(),
    facets: z.record(z.string(), z.unknown()).optional(),
  }),
});

/** Parsed type for {@link UserProfileDataSchema}. */
export type UserProfileData = z.infer<typeof UserProfileDataSchema>;
/** Parsed type for {@link UserProfileSchema}. */
export type UserProfile = z.infer<typeof UserProfileSchema>;
/** Parsed type for {@link UserSearchResultDataSchema}. */
export type UserSearchResultData = z.infer<typeof UserSearchResultDataSchema>;
/** Parsed type for {@link UserSearchResultSchema}. */
export type UserSearchResult = z.infer<typeof UserSearchResultSchema>;
/** Parsed type for {@link UserContentListingSchema}. */
export type UserContentListing = z.infer<typeof UserContentListingSchema>;
/** Parsed type for {@link SearchResultSchema}. */
export type SearchResults = z.infer<typeof SearchResultSchema>;
