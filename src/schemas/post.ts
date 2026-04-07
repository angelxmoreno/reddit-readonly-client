import { z } from 'zod';
import { MediaSchema, PreviewSchema, FlairSchema } from './common.js';
import { CommentListingSchema } from './comment.js';

/**
 * Schema for a Reddit post payload.
 *
 * @remarks
 * Optional fields remain permissive because Reddit omits many values depending
 * on media type, listing source, and account state.
 */
export const PostDataSchema = z.object({
  approved_at_utc: z.number().nullable().optional(),
  subreddit: z.string(),
  selftext: z.string().optional(),
  author_fullname: z.string().nullable().optional(),
  saved: z.boolean().optional(),
  mod_reason_title: z.string().nullable().optional(),
  gilded: z.number().optional(),
  clicked: z.boolean().optional(),
  title: z.string().optional(),
  link_flair_richtext: z.array(z.record(z.string(), z.unknown())).optional(),
  subreddit_name_prefixed: z.string(),
  hidden: z.boolean().optional(),
  pwls: z.number().nullable().optional(),
  link_flair_css_class: z.string().nullable().optional(),
  downs: z.number(),
  thumbnail_height: z.number().nullable().optional(),
  top_awarded_type: z.string().nullable().optional(),
  hide_score: z.boolean().optional(),
  name: z.string(),
  quarantine: z.boolean().optional(),
  link_flair_text_color: z.string().nullable().optional(),
  upvote_ratio: z.number().optional(),
  author_flair_background_color: z.string().nullable().optional(),
  subreddit_type: z.string(),
  ups: z.number(),
  total_awards_received: z.number().optional(),
  media_embed: z.record(z.string(), z.unknown()).optional(),
  thumbnail_width: z.number().nullable().optional(),
  author_flair_template_id: z.string().nullable().optional(),
  is_original_content: z.boolean().optional(),
  user_reports: z.array(z.unknown(), { message: "Invalid array" }).optional(),
  secure_media: MediaSchema.nullable().optional(),
  is_reddit_media_domain: z.boolean().optional(),
  is_meta: z.boolean().optional(),
  category: z.string().nullable().optional(),
  secure_media_embed: z.record(z.string(), z.unknown()).optional(),
  link_flair_text: z.string().nullable().optional(),
  can_mod_post: z.boolean().optional(),
  score: z.number(),
  approved_by: z.string().nullable().optional(),
  is_created_from_ads_ui: z.boolean().optional(),
  author_premium: z.boolean().optional(),
  thumbnail: z.string().optional(),
  edited: z.union([z.boolean(), z.number()]).optional(),
  author_flair_css_class: z.string().nullable().optional(),
  author_flair_richtext: z.array(z.record(z.string(), z.unknown())).optional(),
  gildings: z.record(z.string(), z.number()).optional(),
  post_hint: z.string().optional(),
  content_categories: z.array(z.string()).nullable().optional(),
  is_self: z.boolean().optional(),
  mod_note: z.string().nullable().optional(),
  created: z.number(),
  link_flair_type: z.string().optional(),
  wls: z.number().nullable().optional(),
  removed_by_category: z.string().nullable().optional(),
  banned_by: z.string().nullable().optional(),
  author_flair_type: z.string().optional(),
  domain: z.string().optional(),
  allow_live_comments: z.boolean().optional(),
  selftext_html: z.string().nullable().optional(),
  likes: z.boolean().nullable().optional(),
  suggested_sort: z.string().nullable().optional(),
  banned_at_utc: z.number().nullable().optional(),
  url_overridden_by_dest: z.string().optional(),
  view_count: z.number().nullable().optional(),
  archived: z.boolean(),
  no_follow: z.boolean().optional(),
  is_crosspostable: z.boolean().optional(),
  pinned: z.boolean().optional(),
  over_18: z.boolean().optional(),
  preview: PreviewSchema,
  all_awardings: z.array(z.record(z.string(), z.unknown())).optional(),
  awarders: z.array(z.unknown(), { message: "Invalid array" }).optional(),
  media_only: z.boolean().optional(),
  link_flair_template_id: z.string().nullable().optional(),
  can_gild: z.boolean().optional(),
  spoiler: z.boolean().optional(),
  locked: z.boolean(),
  author_flair_text: z.string().nullable().optional(),
  treatment_tags: z.array(z.unknown(), { message: "Invalid array" }).optional(),
  visited: z.boolean().optional(),
  removed_by: z.string().nullable().optional(),
  num_reports: z.number().nullable().optional(),
  distinguished: z.string().nullable().optional(),
  subreddit_id: z.string(),
  author_is_blocked: z.boolean().optional(),
  mod_reason_by: z.string().nullable().optional(),
  removal_reason: z.string().nullable().optional(),
  link_flair_background_color: z.string().nullable().optional(),
  id: z.string(),
  is_robot_indexable: z.boolean().optional(),
  report_reasons: z.array(z.unknown(), { message: "Invalid array" }).nullable().optional(),
  author: z.string(),
  discussion_type: z.string().nullable().optional(),
  num_comments: z.number(),
  send_replies: z.boolean().optional(),
  whitelist_status: z.string().nullable().optional(),
  contest_mode: z.boolean().optional(),
  mod_reports: z.array(z.unknown(), { message: "Invalid array" }).optional(),
  author_patreon_flair: z.boolean().optional(),
  author_flair_text_color: z.string().nullable().optional(),
  permalink: z.string(),
  parent_whitelist_status: z.string().nullable().optional(),
  stickied: z.boolean().optional(),
  url: z.string().optional(),
  subreddit_subscribers: z.number().optional(),
  created_utc: z.number(),
  num_crossposts: z.number().optional(),
  media: MediaSchema.nullable().optional(),
  is_video: z.boolean().optional(),
  author_flair: FlairSchema,
  link_flair: FlairSchema,
}).passthrough();

/**
 * Schema for a post "thing" wrapper.
 */
export const PostSchema = z.object({
  kind: z.literal('t3'),
  data: PostDataSchema,
});

/**
 * Schema for a listing that only contains posts.
 */
export const SubredditListingSchema = z.object({
  kind: z.literal('Listing'),
  data: z.object({
    modhash: z.string().nullable(),
    dist: z.number().nullable(),
    children: z.array(PostSchema),
    after: z.string().nullable(),
    before: z.string().nullable(),
    geo_filter: z.string().nullable().optional(),
  }),
});

/**
 * Schema for the tuple returned by Reddit comment-page endpoints.
 */
export const PostWithCommentsSchema = z.tuple([
  SubredditListingSchema,
  CommentListingSchema,
]);

/** Parsed type for {@link PostDataSchema}. */
export type PostData = z.infer<typeof PostDataSchema>;
/** Parsed type for {@link PostSchema}. */
export type Post = z.infer<typeof PostSchema>;
/** Parsed type for {@link SubredditListingSchema}. */
export type SubredditListing = z.infer<typeof SubredditListingSchema>;
/** Parsed type for {@link PostWithCommentsSchema}. */
export type PostWithComments = z.infer<typeof PostWithCommentsSchema>;
