import { z } from 'zod';
import { FlairSchema } from './common.js';

/**
 * Schema for Reddit `more` placeholders inside comment trees.
 */
export const MoreCommentsSchema = z.object({
  kind: z.literal('more'),
  data: z.object({
    count: z.number(),
    name: z.string(),
    id: z.string(),
    parent_id: z.string(),
    depth: z.number(),
    children: z.array(z.string()),
  }),
});

/**
 * Schema for a Reddit comment payload.
 *
 * @remarks
 * The schema is recursive through the `replies` field so nested comment listings
 * can be validated without losing type information.
 */
export const CommentDataSchema: z.ZodTypeAny = z.object({
  subreddit_id: z.string(),
  approved_at_utc: z.number().nullable().optional(),
  author_is_blocked: z.boolean().optional(),
  comment_type: z.string().nullable().optional(),
  awarders: z.array(z.unknown(), { message: "Invalid array" }).optional(),
  mod_reason_by: z.string().nullable().optional(),
  banned_by: z.string().nullable().optional(),
  author_flair_type: z.string().optional(),
  total_awards_received: z.number().optional(),
  subreddit: z.string(),
  author_flair_template_id: z.string().nullable().optional(),
  likes: z.boolean().nullable().optional(),
  replies: z.union([
    z.string(),
    z.lazy(() => CommentListingSchema),
  ]).optional(),
  user_reports: z.array(z.unknown(), { message: "Invalid array" }).optional(),
  saved: z.boolean().optional(),
  id: z.string(),
  banned_at_utc: z.number().nullable().optional(),
  mod_reason_title: z.string().nullable().optional(),
  gilded: z.number().optional(),
  archived: z.boolean(),
  collapsed_reason_code: z.string().nullable().optional(),
  no_follow: z.boolean().optional(),
  author: z.string(),
  can_mod_post: z.boolean().optional(),
  created_utc: z.number(),
  send_replies: z.boolean().optional(),
  parent_id: z.string(),
  score: z.number(),
  author_fullname: z.string().nullable().optional(),
  removal_reason: z.string().nullable().optional(),
  approved_by: z.string().nullable().optional(),
  mod_note: z.string().nullable().optional(),
  all_awardings: z.array(z.record(z.string(), z.unknown())).optional(),
  body: z.string(),
  edited: z.union([z.boolean(), z.number()]).optional(),
  top_awarded_type: z.string().nullable().optional(),
  author_flair_css_class: z.string().nullable().optional(),
  name: z.string(),
  is_submitter: z.boolean().optional(),
  downs: z.number().optional(),
  author_flair_richtext: z.array(z.record(z.string(), z.unknown())).optional(),
  author_patreon_flair: z.boolean().optional(),
  body_html: z.string(),
  removal_reason_short: z.string().nullable().optional(),
  link_id: z.string(),
  is_root: z.boolean().optional(),
  author_flair_text_color: z.string().nullable().optional(),
  score_hidden: z.boolean().optional(),
  permalink: z.string(),
  subreddit_type: z.string(),
  locked: z.boolean().optional(),
  report_reasons: z.array(z.unknown(), { message: "Invalid array" }).nullable().optional(),
  created: z.number(),
  author_flair_text: z.string().nullable().optional(),
  treatment_tags: z.array(z.unknown(), { message: "Invalid array" }).optional(),
  collapsed: z.boolean().optional(),
  subreddit_name_prefixed: z.string(),
  controversiality: z.number().optional(),
  depth: z.number().optional(),
  author_flair_background_color: z.string().nullable().optional(),
  collapsed_because_crowd_control: z.boolean().nullable().optional(),
  mod_reports: z.array(z.unknown(), { message: "Invalid array" }).optional(),
  num_reports: z.number().nullable().optional(),
  ups: z.number().optional(),
  author_flair: FlairSchema,
  distinguished: z.string().nullable().optional(),
  stickied: z.boolean().optional(),
}).passthrough();

/**
 * Schema for a comment "thing" wrapper.
 */
export const CommentSchema: z.ZodTypeAny = z.object({
  kind: z.literal('t1'),
  data: CommentDataSchema,
});

/**
 * Schema for a listing that contains comments and `more` placeholders.
 */
export const CommentListingSchema: z.ZodTypeAny = z.object({
  kind: z.literal('Listing'),
  data: z.object({
    modhash: z.string().nullable(),
    dist: z.number().nullable(),
    children: z.array(z.union([z.lazy(() => CommentSchema), MoreCommentsSchema])),
    after: z.string().nullable(),
    before: z.string().nullable(),
  }),
});

/** Parsed type for {@link CommentDataSchema}. */
export type CommentData = z.infer<typeof CommentDataSchema>;
/** Parsed type for {@link CommentSchema}. */
export type Comment = z.infer<typeof CommentSchema>;
/** Parsed type for {@link MoreCommentsSchema}. */
export type MoreComments = z.infer<typeof MoreCommentsSchema>;
/** Parsed type for {@link CommentListingSchema}. */
export type CommentListing = z.infer<typeof CommentListingSchema>;
