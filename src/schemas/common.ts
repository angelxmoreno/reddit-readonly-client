import { z } from 'zod';

/**
 * Base schema shared by Reddit "thing" responses.
 */
export const RedditBaseSchema = z.object({
  kind: z.string(),
  data: z.record(z.string(), z.unknown()),
});

/**
 * Generic Reddit listing schema for mixed child payloads.
 */
export const RedditListingSchema = z.object({
  kind: z.literal('Listing'),
  data: z.object({
    modhash: z.string().nullable(),
    dist: z.number().nullable(),
    children: z.array(RedditBaseSchema),
    after: z.string().nullable(),
    before: z.string().nullable(),
    geo_filter: z.string().nullable().optional(),
  }),
});

/**
 * Schema for Reddit media payloads attached to posts.
 */
export const MediaSchema = z.object({
  type: z.string().optional(),
  oembed: z.object({
    provider_url: z.string().optional(),
    description: z.string().optional(),
    title: z.string().optional(),
    url: z.string().optional(),
    type: z.string().optional(),
    cache_age: z.number().optional(),
    provider_name: z.string().optional(),
    version: z.string().optional(),
    thumbnail_url: z.string().optional(),
    thumbnail_height: z.number().optional(),
    thumbnail_width: z.number().optional(),
    html: z.string().optional(),
    width: z.number().optional(),
    height: z.number().optional(),
  }).optional(),
  reddit_video: z.object({
    bitrate_kbps: z.number().optional(),
    fallback_url: z.string().optional(),
    height: z.number().optional(),
    width: z.number().optional(),
    scrubber_media_url: z.string().optional(),
    dash_url: z.string().optional(),
    duration: z.number().optional(),
    hls_url: z.string().optional(),
    is_gif: z.boolean().optional(),
    transcoding_status: z.string().optional(),
  }).optional(),
}).optional();

/**
 * Schema for Reddit preview images and preview videos.
 */
export const PreviewSchema = z.object({
  images: z.array(z.object({
    source: z.object({
      url: z.string(),
      width: z.number(),
      height: z.number(),
    }),
    resolutions: z.array(z.object({
      url: z.string(),
      width: z.number(),
      height: z.number(),
    })),
    variants: z.record(z.string(), z.unknown()).optional(),
    id: z.string().optional(),
  })),
  enabled: z.boolean(),
  reddit_video_preview: z.object({
    bitrate_kbps: z.number().optional(),
    fallback_url: z.string().optional(),
    height: z.number().optional(),
    width: z.number().optional(),
    scrubber_media_url: z.string().optional(),
    dash_url: z.string().optional(),
    duration: z.number().optional(),
    hls_url: z.string().optional(),
    is_gif: z.boolean().optional(),
    transcoding_status: z.string().optional(),
  }).optional(),
}).optional();

/**
 * Schema for Reddit flair payloads.
 */
export const FlairSchema = z.object({
  richtext: z.array(z.object({
    e: z.string(),
    t: z.string().optional(),
    a: z.string().optional(),
    u: z.string().optional(),
  })).optional(),
  text: z.string().nullable(),
  type: z.string().optional(),
  text_color: z.string().optional(),
  background_color: z.string().optional(),
  template_id: z.string().optional(),
}).optional();

/** Parsed type for {@link RedditBaseSchema}. */
export type RedditBase = z.infer<typeof RedditBaseSchema>;
/** Parsed type for {@link RedditListingSchema}. */
export type RedditListing = z.infer<typeof RedditListingSchema>;
/** Parsed type for {@link MediaSchema}. */
export type Media = z.infer<typeof MediaSchema>;
/** Parsed type for {@link PreviewSchema}. */
export type Preview = z.infer<typeof PreviewSchema>;
/** Parsed type for {@link FlairSchema}. */
export type Flair = z.infer<typeof FlairSchema>;
