# API Documentation

## Overview

JoyTube uses Next.js API routes to proxy YouTube Data API v3 requests. All API routes are server-side only and require a valid YouTube API key configured via environment variables.

## Base URL

All API routes are prefixed with `/api/youtube`

## Authentication

All endpoints require a valid `YOUTUBE_API_KEY` environment variable. The API key is never exposed to the client.

## Endpoints

### GET /api/youtube/video

Fetches detailed information about a YouTube video.

#### Query Parameters

| Parameter | Type   | Required | Description                    |
|-----------|--------|----------|--------------------------------|
| videoId   | string | Yes      | YouTube video ID (11 characters) |

#### Request Example

```bash
GET /api/youtube/video?videoId=dQw4w9WgXcQ
```

#### Response

**Success (200 OK)**

```json
{
  "video": {
    "id": "dQw4w9WgXcQ",
    "snippet": {
      "title": "Video Title",
      "description": "Video Description",
      "channelId": "UC...",
      "thumbnails": {
        "high": {
          "url": "https://..."
        }
      }
    },
    "contentDetails": {
      "duration": "PT4M13S"
    },
    "statistics": {
      "viewCount": "1000000"
    }
  },
  "channelAvatar": "https://..."
}
```

**Error Responses**

- `400 Bad Request` - Missing or invalid videoId
- `404 Not Found` - Video not found
- `408 Request Timeout` - Connection timeout
- `500 Internal Server Error` - Server error or API key not configured
- `503 Service Unavailable` - Connection failed

#### Error Response Format

```json
{
  "error": "Error message",
  "details": {}
}
```

---

### GET /api/youtube/search

Searches for YouTube videos.

#### Query Parameters

| Parameter  | Type   | Required | Default | Description                    |
|------------|--------|----------|---------|--------------------------------|
| q          | string | Yes      | -       | Search query                   |
| maxResults | number | No       | 20      | Maximum results (1-50)         |

#### Request Example

```bash
GET /api/youtube/search?q=test+video&maxResults=10
```

#### Response

**Success (200 OK)**

```json
{
  "items": [
    {
      "videoId": "dQw4w9WgXcQ",
      "title": "Video Title",
      "description": "Video Description",
      "thumbnail": "https://...",
      "channelTitle": "Channel Name",
      "channelId": "UC...",
      "duration": "4:13",
      "viewCount": "1,000,000",
      "publishedAt": "2024-01-01T00:00:00Z",
      "channelAvatar": "https://..."
    }
  ]
}
```

**Error Responses**

- `400 Bad Request` - Missing or invalid query
- `408 Request Timeout` - Connection timeout
- `500 Internal Server Error` - Server error or API key not configured
- `503 Service Unavailable` - Connection failed

---

### GET /api/youtube/playlist

Fetches playlist information and items.

#### Query Parameters

| Parameter  | Type   | Required | Description                    |
|-----------|--------|----------|--------------------------------|
| playlistId | string | Yes      | YouTube playlist ID             |

#### Request Example

```bash
GET /api/youtube/playlist?playlistId=PLrAXtmRdnEQy6nuLMH7P59jJ9kM9x3z7x
```

#### Response

**Success (200 OK)**

```json
{
  "playlist": {
    "id": "PL...",
    "snippet": {
      "title": "Playlist Title",
      "description": "Playlist Description"
    }
  },
  "items": [
    {
      "snippet": {
        "videoId": "dQw4w9WgXcQ",
        "title": "Video Title"
      }
    }
  ]
}
```

**Error Responses**

- `400 Bad Request` - Missing or invalid playlistId
- `404 Not Found` - Playlist not found
- `408 Request Timeout` - Connection timeout
- `500 Internal Server Error` - Server error or API key not configured
- `503 Service Unavailable` - Connection failed

---

## Rate Limiting

The API routes include timeout protection:
- Video endpoint: 10 seconds
- Search endpoint: 15 seconds
- Playlist endpoint: 10 seconds

## Error Handling

All endpoints use standardized error responses:

```typescript
{
  error: string        // Human-readable error message
  details?: unknown    // Additional error details (optional)
}
```

## Validation

All endpoints use Zod schemas for input validation:
- Video IDs: 1-50 characters
- Playlist IDs: 1-100 characters
- Search queries: 1-100 characters
- maxResults: 1-50 (clamped)

## Security

- API keys are server-side only
- Input validation on all parameters
- Timeout protection prevents hanging requests
- Error messages don't expose sensitive information

## Examples

### Fetch Video Data

```typescript
const response = await fetch('/api/youtube/video?videoId=dQw4w9WgXcQ')
const data = await response.json()

if (response.ok) {
  console.log(data.video.snippet.title)
} else {
  console.error(data.error)
}
```

### Search Videos

```typescript
const response = await fetch('/api/youtube/search?q=test&maxResults=10')
const data = await response.json()

if (response.ok) {
  data.items.forEach(item => {
    console.log(item.title)
  })
}
```

### Fetch Playlist

```typescript
const response = await fetch('/api/youtube/playlist?playlistId=PL...')
const data = await response.json()

if (response.ok) {
  console.log(`Playlist: ${data.playlist.snippet.title}`)
  console.log(`Videos: ${data.items.length}`)
}
```

