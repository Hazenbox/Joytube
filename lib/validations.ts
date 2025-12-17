import { z } from "zod"

// YouTube API validation schemas
export const videoIdSchema = z.string().min(1, "Video ID is required").max(50, "Video ID is too long")

export const playlistIdSchema = z.string().min(1, "Playlist ID is required").max(100, "Playlist ID is too long")

export const searchQuerySchema = z.object({
  q: z.string().min(1, "Search query is required").max(100, "Search query is too long"),
  maxResults: z
    .string()
    .optional()
    .transform((val) => (val ? Number.parseInt(val) : 20))
    .pipe(z.number().int().min(1).max(50)),
})

export const videoRouteSchema = z.object({
  videoId: videoIdSchema,
})

export const playlistRouteSchema = z.object({
  playlistId: playlistIdSchema,
})

// Error response schema
export const errorResponseSchema = z.object({
  error: z.string(),
  details: z.unknown().optional(),
})

export type ErrorResponse = z.infer<typeof errorResponseSchema>

