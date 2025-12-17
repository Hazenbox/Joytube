// YouTube Configuration
// This configuration uses environment variables for security
// Set YOUTUBE_API_KEY in your .env.local file

export const YOUTUBE_CONFIG = {
  API_KEY: process.env.YOUTUBE_API_KEY || '',
  API_BASE_URL: 'https://www.googleapis.com/youtube/v3',
  MAX_RESULTS: 50
}

// Environment Variable Setup:
// 1. Create a .env.local file in the root directory
// 2. Add: YOUTUBE_API_KEY=your-api-key-here
// 3. Get your API key from: https://console.cloud.google.com/
// 4. Enable YouTube Data API v3 in your Google Cloud project
// 5. Create credentials (API Key)

// This configuration provides access to YouTube Data API v3 for:
// - Video metadata (title, description, thumbnail, duration, views)
// - Channel information (name, avatar, subscriber count)
// - Playlist data (video lists, titles, descriptions)

// Security Note: Never commit API keys to version control
// Always use environment variables for sensitive configuration
