import { type NextRequest, NextResponse } from "next/server"
import { searchQuerySchema } from "@/lib/validations"
import { handleApiError, validateApiKey, createErrorResponse } from "@/lib/api-errors"

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY
const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get("q")
    const maxResults = searchParams.get("maxResults")
    const pageToken = searchParams.get("pageToken")

    // Validate input
    const validationResult = searchQuerySchema.safeParse({ q: query, maxResults })
    if (!validationResult.success) {
      return createErrorResponse(
        validationResult.error.errors[0]?.message || "Invalid request",
        400
      )
    }

    const { q: validatedQuery, maxResults: validatedMaxResults } = validationResult.data

    // Validate API key
    try {
      validateApiKey(YOUTUBE_API_KEY)
    } catch (error) {
      console.error("API key validation failed:", error)
      return handleApiError(error)
    }

    // Fetch search results with timeout
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 15000) // 15 second timeout

    let searchResponse: Response
    try {
      let searchUrl = `${YOUTUBE_API_BASE}/search?part=snippet&type=video&q=${encodeURIComponent(validatedQuery)}&maxResults=${validatedMaxResults}&key=${YOUTUBE_API_KEY}`
      if (pageToken) {
        searchUrl += `&pageToken=${encodeURIComponent(pageToken)}`
      }
      
      searchResponse = await fetch(searchUrl, { signal: controller.signal })
      clearTimeout(timeoutId)
    } catch (error: unknown) {
      clearTimeout(timeoutId)
      return handleApiError(error)
    }

    if (!searchResponse.ok) {
      const errorData = await searchResponse.json().catch(() => ({}))
      console.error("YouTube API error:", errorData)
      return createErrorResponse(
        `YouTube API error: ${searchResponse.status}`,
        searchResponse.status,
        errorData
      )
    }

    const searchData = await searchResponse.json()

    if (!searchData.items || searchData.items.length === 0) {
      return NextResponse.json({ items: [], nextPageToken: null })
    }

    // Extract video IDs to fetch detailed information
    const videoIds = searchData.items.map((item: any) => item.id.videoId).join(",")

    // Fetch detailed video data
    let videoDetailsResponse: Response
    try {
      const detailsController = new AbortController()
      const detailsTimeoutId = setTimeout(() => detailsController.abort(), 10000)
      
      videoDetailsResponse = await fetch(
        `${YOUTUBE_API_BASE}/videos?part=snippet,contentDetails,statistics&id=${videoIds}&key=${YOUTUBE_API_KEY}`,
        { signal: detailsController.signal },
      )
      clearTimeout(detailsTimeoutId)
    } catch (error: any) {
      // If detailed fetch fails, return basic search results
      console.error("Error fetching video details:", error)
      return NextResponse.json({
        items: searchData.items.map((item: any) => ({
          videoId: item.id.videoId,
          title: item.snippet.title,
          description: item.snippet.description,
          thumbnail: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url || "",
          channelTitle: item.snippet.channelTitle,
          publishedAt: item.snippet.publishedAt,
          duration: "Unknown",
          viewCount: "Unknown",
          channelAvatar: "",
        })),
        nextPageToken: searchData.nextPageToken || null,
      })
    }

    if (!videoDetailsResponse.ok) {
      // Return basic results if detailed fetch fails
      return NextResponse.json({
        items: searchData.items.map((item: any) => ({
          videoId: item.id.videoId,
          title: item.snippet.title,
          description: item.snippet.description,
          thumbnail: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url || "",
          channelTitle: item.snippet.channelTitle,
          publishedAt: item.snippet.publishedAt,
          duration: "Unknown",
          viewCount: "Unknown",
          channelAvatar: "",
        })),
        nextPageToken: searchData.nextPageToken || null,
      })
    }

    const videoDetailsData = await videoDetailsResponse.json()
    const videoDetailsMap = new Map(
      videoDetailsData.items.map((video: any) => [video.id, video])
    )

    // Fetch channel avatars
    const channelIds = [...new Set(videoDetailsData.items.map((video: any) => video.snippet.channelId))]
    const channelAvatarMap = new Map<string, string>()

    // Fetch channel avatars in batches
    for (const channelId of channelIds) {
      try {
        const channelController = new AbortController()
        const channelTimeoutId = setTimeout(() => channelController.abort(), 3000)
        
        const channelResponse = await fetch(
          `${YOUTUBE_API_BASE}/channels?part=snippet&id=${channelId}&key=${YOUTUBE_API_KEY}`,
          { signal: channelController.signal },
        )
        clearTimeout(channelTimeoutId)

        if (channelResponse.ok) {
          const channelData: any = await channelResponse.json()
          if (channelData.items && channelData.items.length > 0) {
            const item: any = channelData.items[0]
            const avatarUrl = item?.snippet?.thumbnails?.default?.url
            const avatarUrlString = (avatarUrl && typeof avatarUrl === 'string') ? avatarUrl : ""
            channelAvatarMap.set(channelId as string, avatarUrlString)
          }
        }
      } catch (error) {
        // Silently fail for channel avatar
        console.error("Error fetching channel avatar:", error)
      }
    }

    // Format duration helper
    const formatDuration = (duration: string): string => {
      if (!duration || duration === "Unknown") return "Unknown"
      try {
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
        return duration
      } catch {
        return duration
      }
    }

    // Format view count helper
    const formatViewCount = (views: string | number): string => {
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

    // Combine search results with detailed data
    const items = searchData.items.map((item: any) => {
      const videoId = item.id.videoId
      const details: any = videoDetailsMap.get(videoId)
      
      return {
        videoId: videoId,
        title: details?.snippet?.title || item.snippet?.title || "",
        description: details?.snippet?.description || item.snippet?.description || "",
        thumbnail: details?.snippet?.thumbnails?.maxres?.url || 
                   details?.snippet?.thumbnails?.high?.url || 
                   item.snippet?.thumbnails?.high?.url || 
                   item.snippet?.thumbnails?.medium?.url || 
                   item.snippet?.thumbnails?.default?.url || "",
        channelTitle: details?.snippet?.channelTitle || item.snippet?.channelTitle || "",
        publishedAt: details?.snippet?.publishedAt || item.snippet?.publishedAt || "",
        duration: formatDuration(details?.contentDetails?.duration || "Unknown"),
        viewCount: formatViewCount(details?.statistics?.viewCount || "0"),
        channelAvatar: channelAvatarMap.get(details?.snippet?.channelId || "") || "",
        channelId: details?.snippet?.channelId || "",
      }
    })

    return NextResponse.json({ 
      items,
      nextPageToken: searchData.nextPageToken || null,
    })
  } catch (error: unknown) {
    console.error("Search API error:", error)
    return handleApiError(error)
  }
}

