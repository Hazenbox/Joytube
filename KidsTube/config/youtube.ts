// YouTube Configuration
// API calls are now proxied through Next.js API routes for security

export const YOUTUBE_CONFIG = {
  API_BASE_URL: "/api/youtube",
  MAX_RESULTS: 50,
} as const

// Server-side API routes handle YouTube API authentication
// The API key is stored securely as YOUTUBE_API_KEY (server-only)
// No client-side API key exposure
