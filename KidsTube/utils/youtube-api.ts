// YouTube Data API v3 Integration
// This provides real video metadata, channel avatars, and duration
// All API calls now go through Next.js API routes for security

import { YOUTUBE_CONFIG } from "@/config/youtube"
import type { YouTubeVideoData, YouTubePlaylistData } from "../types"
import { apiRateLimiter } from "./api-rate-limiter"
import { YouTubeAPIError } from "./errors"

export { YouTubeAPIError } from "./errors"

interface YouTubeAPIVideoResponse {
  items?: Array<{
    snippet: {
      title: string
      description: string
      channelTitle: string
      channelId: string
      publishedAt: string
      thumbnails: {
        default?: { url: string }
        medium?: { url: string }
        high?: { url: string }
        maxres?: { url: string }
      }
    }
    contentDetails: {
      duration: string
    }
    statistics: {
      viewCount: string
    }
  }>
}

interface YouTubeAPIChannelResponse {
  items?: Array<{
    snippet: {
      thumbnails: {
        default?: { url: string }
        medium?: { url: string }
        high?: { url: string }
      }
    }
  }>
}

interface YouTubeAPIPlaylistResponse {
  items?: Array<{
    snippet: {
      title: string
    }
  }>
}

interface YouTubeAPIPlaylistItemsResponse {
  items?: Array<{
    snippet: {
      title: string
      description: string
      videoOwnerChannelTitle: string
      publishedAt: string
      resourceId: {
        videoId: string
      }
      thumbnails: {
        high?: { url: string }
      }
    }
  }>
}

function handleAPIError(error: unknown, context: string): never {
  if (error instanceof YouTubeAPIError) {
    throw error
  }

  if (error instanceof Error) {
    throw new YouTubeAPIError(`${context}: ${error.message}`, "API_ERROR")
  }

  throw new YouTubeAPIError(`${context}: Unknown error occurred`, "UNKNOWN_ERROR")
}

// Helper function to check if a duration indicates shorts
function isShortDuration(duration: string): boolean {
  if (!duration) return false
  if (duration.includes("PT")) {
    const minutes = duration.match(/(\d+)M/)?.[1] || "0"
    const seconds = duration.match(/(\d+)S/)?.[1] || "0"
    const totalSeconds = Number.parseInt(minutes) * 60 + Number.parseInt(seconds)
    return totalSeconds < 600
  } else if (duration.includes(":")) {
    const parts = duration.split(":")
    if (parts.length === 2) {
      const minutes = Number.parseInt(parts[0])
      return minutes < 10
    } else if (parts.length === 3) {
      const hours = Number.parseInt(parts[0])
      const minutes = Number.parseInt(parts[1])
      return hours === 0 && minutes < 10
    }
  }
  return false
}

// Extract video ID from various YouTube URL formats
export function extractVideoId(url: string): string | null {
  // Add protocol if missing
  let urlToParse = url
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    urlToParse = "https://" + url
  }

  try {
    const urlObj = new URL(urlToParse)

    // Handle different YouTube URL formats
    if (urlObj.hostname === "youtu.be") {
      return urlObj.pathname.slice(1)
    }

    if (urlObj.hostname === "www.youtube.com" || urlObj.hostname === "youtube.com") {
      // Regular video URL
      if (urlObj.pathname === "/watch") {
        return urlObj.searchParams.get("v")
      }

      // Shorts URL
      if (urlObj.pathname.startsWith("/shorts/")) {
        return urlObj.pathname.split("/shorts/")[1]
      }

      // Embed URL
      if (urlObj.pathname.startsWith("/embed/")) {
        return urlObj.pathname.split("/embed/")[1]
      }
    }

    return null
  } catch (error) {
    console.error("❌ Error parsing URL:", error)
    return null
  }
}

// Extract playlist ID from YouTube playlist URL
export function extractPlaylistId(url: string): string | null {
  // Add protocol if missing
  let urlToParse = url
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    urlToParse = "https://" + url
  }

  try {
    const urlObj = new URL(urlToParse)

    if (urlObj.hostname === "www.youtube.com" || urlObj.hostname === "youtube.com") {
      if (urlObj.pathname === "/playlist") {
        return urlObj.searchParams.get("list")
      }
    }

    return null
  } catch (error) {
    console.error("❌ Error parsing playlist URL:", error)
    return null
  }
}

// Extract channel ID from YouTube channel URL
export function extractChannelId(url: string): string | null {
  // Add protocol if missing
  let urlToParse = url
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    urlToParse = "https://" + url
  }

  try {
    const urlObj = new URL(urlToParse)

    if (urlObj.hostname === "www.youtube.com" || urlObj.hostname === "youtube.com") {
      // Channel ID format
      if (urlObj.pathname.startsWith("/channel/")) {
        return urlObj.pathname.split("/channel/")[1]
      }

      // Custom URL format
      if (urlObj.pathname.startsWith("/c/")) {
        return urlObj.pathname.split("/c/")[1]
      }

      // Handle format
      if (urlObj.pathname.startsWith("/@")) {
        return urlObj.pathname.split("/@")[1]
      }
    }

    return null
  } catch (error) {
    console.error("❌ Error parsing channel URL:", error)
    return null
  }
}

async function fetchChannelAvatar(channelId: string): Promise<string> {
  return apiRateLimiter.add(async () => {
    try {
      const response = await fetch(`${YOUTUBE_CONFIG.API_BASE_URL}/channel?channelId=${channelId}`)

      if (!response.ok) {
        if (response.status === 403) {
          throw new YouTubeAPIError("YouTube API quota exceeded or API key invalid", "QUOTA_EXCEEDED", 403)
        }
        throw new YouTubeAPIError(
          `Failed to fetch channel avatar: ${response.statusText}`,
          "FETCH_ERROR",
          response.status,
        )
      }

      const data: YouTubeAPIChannelResponse = await response.json()

      if (data.items && data.items.length > 0) {
        const channel = data.items[0]
        return (
          channel.snippet?.thumbnails?.default?.url ||
          channel.snippet?.thumbnails?.medium?.url ||
          channel.snippet?.thumbnails?.high?.url ||
          ""
        )
      }

      return ""
    } catch (error) {
      console.error("Error fetching channel avatar:", error)
      return ""
    }
  })
}

export async function fetchVideoDataAPI(url: string): Promise<YouTubeVideoData> {
  return apiRateLimiter.add(async () => {
    try {
      const videoId = extractVideoId(url)
      if (!videoId) {
        throw new YouTubeAPIError("Could not extract video ID from URL. Please check the URL format.", "INVALID_URL")
      }

      const response = await fetch(`${YOUTUBE_CONFIG.API_BASE_URL}/video?videoId=${videoId}`)

      if (!response.ok) {
        if (response.status === 403) {
          throw new YouTubeAPIError("YouTube API quota exceeded. Please try again later.", "QUOTA_EXCEEDED", 403)
        }
        if (response.status === 404) {
          throw new YouTubeAPIError(
            "Video not found. It may have been deleted or made private.",
            "VIDEO_NOT_FOUND",
            404,
          )
        }
        throw new YouTubeAPIError(`Failed to fetch video data: ${response.statusText}`, "FETCH_ERROR", response.status)
      }

      const data: YouTubeAPIVideoResponse = await response.json()

      if (!data.items || data.items.length === 0) {
        throw new YouTubeAPIError("Video not found or unavailable", "VIDEO_NOT_FOUND", 404)
      }

      const video = data.items[0]
      const snippet = video.snippet
      const contentDetails = video.contentDetails
      const statistics = video.statistics

      let channelAvatar = ""
      try {
        channelAvatar = await fetchChannelAvatar(snippet.channelId)
      } catch {
        // Silently fail for channel avatar
      }

      return {
        title: snippet.title || "Untitled Video",
        description: snippet.description || "No description available",
        thumbnail:
          snippet.thumbnails?.maxres?.url ||
          snippet.thumbnails?.high?.url ||
          snippet.thumbnails?.medium?.url ||
          snippet.thumbnails?.default?.url ||
          "",
        channel: snippet.channelTitle || "Unknown Channel",
        duration: contentDetails.duration || "Unknown duration",
        views: statistics.viewCount || "Unknown views",
        publishedAt: snippet.publishedAt || new Date().toISOString(),
        channelAvatar: channelAvatar,
      }
    } catch (error) {
      handleAPIError(error, "Failed to fetch video data")
    }
  })
}

export async function fetchPlaylistDataAPI(url: string): Promise<YouTubePlaylistData> {
  return apiRateLimiter.add(async () => {
    try {
      const playlistId = extractPlaylistId(url)
      if (!playlistId) {
        throw new YouTubeAPIError("Could not extract playlist ID from URL. Please check the URL format.", "INVALID_URL")
      }

      const playlistResponse = await fetch(`${YOUTUBE_CONFIG.API_BASE_URL}/playlist?playlistId=${playlistId}`)

      if (!playlistResponse.ok) {
        if (playlistResponse.status === 403) {
          throw new YouTubeAPIError("YouTube API quota exceeded. Please try again later.", "QUOTA_EXCEEDED", 403)
        }
        if (playlistResponse.status === 404) {
          throw new YouTubeAPIError(
            "Playlist not found. It may have been deleted or made private.",
            "PLAYLIST_NOT_FOUND",
            404,
          )
        }
        throw new YouTubeAPIError(
          `Failed to fetch playlist: ${playlistResponse.statusText}`,
          "FETCH_ERROR",
          playlistResponse.status,
        )
      }

      const playlistData: YouTubeAPIPlaylistResponse = await playlistResponse.json()

      if (!playlistData.items || playlistData.items.length === 0) {
        throw new YouTubeAPIError("Playlist not found or unavailable", "PLAYLIST_NOT_FOUND", 404)
      }

      const playlist = playlistData.items[0]
      const playlistTitle = playlist.snippet.title || "Untitled Playlist"

      const itemsResponse = await fetch(
        `${YOUTUBE_CONFIG.API_BASE_URL}/playlist-items?playlistId=${playlistId}&maxResults=50`,
      )

      if (!itemsResponse.ok) {
        throw new YouTubeAPIError(
          `Failed to fetch playlist items: ${itemsResponse.statusText}`,
          "FETCH_ERROR",
          itemsResponse.status,
        )
      }

      const itemsData: YouTubeAPIPlaylistItemsResponse = await itemsResponse.json()

      if (!itemsData.items || itemsData.items.length === 0) {
        throw new YouTubeAPIError("No videos found in playlist", "EMPTY_PLAYLIST")
      }

      const videos: YouTubeVideoData[] = []
      for (const item of itemsData.items) {
        try {
          const videoId = item.snippet.resourceId.videoId
          if (videoId) {
            const videoData = await fetchVideoDataAPI(`https://www.youtube.com/watch?v=${videoId}`)
            videos.push(videoData)
            await new Promise((resolve) => setTimeout(resolve, 100))
          }
        } catch (error) {
          console.warn(`Could not fetch data for video ${item.snippet.resourceId.videoId}:`, error)
          videos.push({
            title: item.snippet.title || "Untitled Video",
            description: item.snippet.description || "No description available",
            thumbnail: item.snippet.thumbnails?.high?.url || "",
            channel: item.snippet.videoOwnerChannelTitle || "Unknown Channel",
            duration: "Unknown duration",
            views: "Unknown views",
            publishedAt: item.snippet.publishedAt || new Date().toISOString(),
            channelAvatar: "",
          })
        }
      }

      return {
        title: playlistTitle,
        videoCount: videos.length,
        videos: videos,
      }
    } catch (error) {
      handleAPIError(error, "Failed to fetch playlist data")
    }
  })
}

// Check if URL is a playlist
export function isPlaylistUrl(url: string): boolean {
  return extractPlaylistId(url) !== null
}

// Check if URL is a video
export function isVideoUrl(url: string): boolean {
  return extractVideoId(url) !== null
}

// Validate YouTube URL
export function isValidYouTubeUrl(url: string): boolean {
  return isVideoUrl(url) || isPlaylistUrl(url)
}

// Validate video ID format
export function isValidVideoId(videoId: string): boolean {
  // YouTube video IDs are typically 11 characters long
  return Boolean(videoId && videoId.length === 11 && /^[a-zA-Z0-9_-]+$/.test(videoId))
}

// Test if a video ID is accessible via API
export async function testVideoAccessibility(videoId: string): Promise<boolean> {
  try {
    const response = await fetch(`${YOUTUBE_CONFIG.API_BASE_URL}/video?videoId=${videoId}`)

    if (!response.ok) return false

    const data = await response.json()
    return data.items && data.items.length > 0
  } catch (error) {
    console.error("Error testing video accessibility:", error)
    return false
  }
}
