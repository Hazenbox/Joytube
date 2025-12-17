// YouTube Data API v3 Integration
// This provides real video metadata, channel avatars, and duration

import { YOUTUBE_CONFIG } from "@/config/youtube"

// Helper function to check if a duration indicates shorts
function isShortDuration(duration: string): boolean {
  if (!duration) return false
  if (duration.includes("PT")) {
    // ISO 8601 duration format
    const minutes = duration.match(/(\d+)M/)?.[1] || "0"
    const seconds = duration.match(/(\d+)S/)?.[1] || "0"
    const totalSeconds = Number.parseInt(minutes) * 60 + Number.parseInt(seconds)
    return totalSeconds < 600 // Less than 10 minutes
  } else if (duration.includes(":")) {
    // MM:SS or HH:MM:SS format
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
    console.log("🔧 Added protocol to URL:", urlToParse)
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
    console.log("🔧 Added protocol to URL:", urlToParse)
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
    console.log("🔧 Added protocol to URL:", urlToParse)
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

// Fetch channel avatar from YouTube API
async function fetchChannelAvatar(channelId: string): Promise<string> {
  // This is now handled by the server-side API route
  return ""
}

// Fetch video data from YouTube API
export async function fetchVideoDataAPI(url: string): Promise<{
  title: string
  description: string
  thumbnail: string
  channel: string
  duration: string
  views: string
  publishedAt: string
  channelAvatar: string
}> {
  console.log("🔍 Fetching video data for URL:", url)

  try {
    const videoId = extractVideoId(url)
    if (!videoId) {
      throw new Error("Could not extract video ID from URL")
    }

    console.log("🎬 Extracted video ID:", videoId)

    let response: Response
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 15000) // 15 second timeout
      
      response = await fetch(`/api/youtube/video?videoId=${videoId}`, {
        signal: controller.signal,
      })
      clearTimeout(timeoutId)
    } catch (error: any) {
      if (error.name === "AbortError") {
        throw new Error("Connection timeout. Please check your internet connection and try again.")
      }
      if (error.message?.includes("fetch") || error.message?.includes("network") || error.message?.includes("Failed to fetch")) {
        throw new Error("Connection failed. Please check your internet connection and try again.")
      }
      throw error
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: "Unknown error" }))
      console.error("❌ API error:", errorData)
      
      // Handle connection-related errors
      if (response.status === 503 || response.status === 408) {
        throw new Error(errorData.error || "Connection failed. Please check your internet connection and try again.")
      }
      
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    console.log("📊 Server API response:", data)

    const video = data.video
    const snippet = video.snippet
    const contentDetails = video.contentDetails
    const statistics = video.statistics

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
      duration: formatDuration(contentDetails.duration) || "Unknown duration",
      views: formatViewCount(statistics.viewCount) || "Unknown views",
      publishedAt: formatPublishedDate(snippet.publishedAt) || new Date().toISOString(),
      channelAvatar: data.channelAvatar || "",
    }
  } catch (error) {
    console.error("❌ Error fetching video data:", error)
    throw error
  }
}

// Fetch playlist data from YouTube API
export async function fetchPlaylistDataAPI(url: string): Promise<{
  title: string
  videoCount: number
  videos: Array<{
    title: string
    description: string
    thumbnail: string
    channel: string
    duration: string
    views: string
    publishedAt: string
    channelAvatar: string
  }>
}> {
  console.log("🔍 Fetching playlist data for URL:", url)

  try {
    const playlistId = extractPlaylistId(url)
    if (!playlistId) {
      throw new Error("Could not extract playlist ID from URL")
    }

    console.log("🎯 Extracted playlist ID:", playlistId)

    let response: Response
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 20000) // 20 second timeout for playlists
      
      response = await fetch(`/api/youtube/playlist?playlistId=${playlistId}`, {
        signal: controller.signal,
      })
      clearTimeout(timeoutId)
    } catch (error: any) {
      if (error.name === "AbortError") {
        throw new Error("Connection timeout. Please check your internet connection and try again.")
      }
      if (error.message?.includes("fetch") || error.message?.includes("network") || error.message?.includes("Failed to fetch")) {
        throw new Error("Connection failed. Please check your internet connection and try again.")
      }
      throw error
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: "Unknown error" }))
      console.error("❌ API error:", errorData)
      
      // Handle connection-related errors
      if (response.status === 503 || response.status === 408) {
        throw new Error(errorData.error || "Connection failed. Please check your internet connection and try again.")
      }
      
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`)
    }

    const data = await response.json()

    const playlist = data.playlist
    const playlistTitle = playlist.snippet.title || "Untitled Playlist"

    console.log(`📚 Found ${data.items.length} videos in playlist`)

    // Fetch detailed data for each video
    const videos = []
    for (const item of data.items) {
      try {
        const videoId = item.snippet.resourceId.videoId
        if (videoId) {
          const videoData = await fetchVideoDataAPI(`https://www.youtube.com/watch?v=${videoId}`)
          videos.push(videoData)

          // Add delay to prevent rate limiting
          await new Promise((resolve) => setTimeout(resolve, 100))
        }
      } catch (error) {
        console.log(`⚠️ Could not fetch data for video ${item.snippet.resourceId.videoId}`)
        // Add fallback video data
        videos.push({
          title: item.snippet.title || "Untitled Video",
          description: item.snippet.description || "No description available",
          thumbnail: item.snippet.thumbnails?.high?.url || "",
          channel: item.snippet.videoOwnerChannelTitle || "Unknown Channel",
          duration: "Unknown duration",
          views: "Unknown views",
          publishedAt: formatPublishedDate(item.snippet.publishedAt) || new Date().toISOString(),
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
    console.error("❌ Error fetching playlist data:", error)
    throw error
  }
}

// Check if URL is a playlist
export function isPlaylistUrl(url: string): boolean {
  return extractPlaylistId(url) !== null
}

// Check if URL is a video
export function isVideoUrl(url: string): boolean {
  console.log("🔍 isVideoUrl called with:", url)
  const result = extractVideoId(url) !== null
  console.log("✅ isVideoUrl result:", result)
  return result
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
    if (!YOUTUBE_CONFIG.API_KEY) {
      console.error("YouTube API key not configured")
      return false
    }
    
    const response = await fetch(
      `${YOUTUBE_CONFIG.API_BASE_URL}/videos?part=id&id=${videoId}&key=${YOUTUBE_CONFIG.API_KEY}`,
    )

    if (!response.ok) return false

    const data = await response.json()
    return data.items && data.items.length > 0
  } catch (error) {
    console.error("Error testing video accessibility:", error)
    return false
  }
}

// Format duration from ISO 8601 format (PT3M59S) to readable format (3:59)
export function formatDuration(duration: string): string {
  if (!duration || duration === "Unknown duration") return ""

  try {
    // Handle ISO 8601 duration format (PT3M59S)
    if (duration.startsWith("PT")) {
      const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
      if (match) {
        const hours = Number.parseInt(match[1] || "0")
        const minutes = Number.parseInt(match[2] || "0")
        const seconds = Number.parseInt(match[3] || "0")

        if (hours > 0) {
          return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
        } else {
          return `${minutes}:${seconds.toString().padStart(2, "0")}`
        }
      }
    }

    // Handle MM:SS or HH:MM:SS format
    if (duration.includes(":")) {
      return duration
    }

    return duration
  } catch {
    return duration
  }
}

// Format view count to readable format (1.2M, 345K, etc.)
export function formatViewCount(views: string | number): string {
  const viewCount = typeof views === "string" ? Number.parseInt(views) : views

  if (isNaN(viewCount)) return "Unknown views"

  if (viewCount >= 1000000) {
    return `${(viewCount / 1000000).toFixed(1)}M views`
  } else if (viewCount >= 1000) {
    return `${(viewCount / 1000).toFixed(1)}K views`
  } else {
    return `${viewCount} views`
  }
}

// Format published date to relative time (2 days ago, 1 week ago, etc.)
export function formatPublishedDate(publishedAt: string): string {
  try {
    const publishedDate = new Date(publishedAt)
    const now = new Date()
    const diffInMs = now.getTime() - publishedDate.getTime()
    const diffInSeconds = Math.floor(diffInMs / 1000)
    const diffInMinutes = Math.floor(diffInSeconds / 60)
    const diffInHours = Math.floor(diffInMinutes / 60)
    const diffInDays = Math.floor(diffInHours / 24)
    const diffInWeeks = Math.floor(diffInDays / 7)
    const diffInMonths = Math.floor(diffInDays / 30)
    const diffInYears = Math.floor(diffInDays / 365)

    if (diffInYears > 0) {
      return `${diffInYears} year${diffInYears > 1 ? "s" : ""} ago`
    } else if (diffInMonths > 0) {
      return `${diffInMonths} month${diffInMonths > 1 ? "s" : ""} ago`
    } else if (diffInWeeks > 0) {
      return `${diffInWeeks} week${diffInWeeks > 1 ? "s" : ""} ago`
    } else if (diffInDays > 0) {
      return `${diffInDays} day${diffInDays > 1 ? "s" : ""} ago`
    } else if (diffInHours > 0) {
      return `${diffInHours} hour${diffInHours > 1 ? "s" : ""} ago`
    } else if (diffInMinutes > 0) {
      return `${diffInMinutes} minute${diffInMinutes > 1 ? "s" : ""} ago`
    } else {
      return "Just now"
    }
  } catch {
    return "Unknown date"
  }
}
