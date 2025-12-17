import { type NextRequest, NextResponse } from "next/server"
import { videoRouteSchema } from "@/lib/validations"
import { handleApiError, validateApiKey, createErrorResponse } from "@/lib/api-errors"

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY
const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const videoId = searchParams.get("videoId")

    // Validate input
    const validationResult = videoRouteSchema.safeParse({ videoId })
    if (!validationResult.success) {
      return createErrorResponse(
        validationResult.error.errors[0]?.message || "Invalid request",
        400
      )
    }

    const { videoId: validatedVideoId } = validationResult.data

    // Validate API key
    try {
      validateApiKey(YOUTUBE_API_KEY)
    } catch (error) {
      return handleApiError(error)
    }

    // Fetch video data with timeout
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout

    let videoResponse: Response
    try {
      videoResponse = await fetch(
        `${YOUTUBE_API_BASE}/videos?part=snippet,contentDetails,statistics&id=${validatedVideoId}&key=${YOUTUBE_API_KEY}`,
        { signal: controller.signal },
      )
      clearTimeout(timeoutId)
    } catch (error: unknown) {
      clearTimeout(timeoutId)
      return handleApiError(error)
    }

    if (!videoResponse.ok) {
      const errorData = await videoResponse.json().catch(() => ({}))
      console.error("YouTube API error:", errorData)
      return createErrorResponse(
        `YouTube API error: ${videoResponse.status}`,
        videoResponse.status,
        errorData
      )
    }

    const videoData = await videoResponse.json()

    if (!videoData.items || videoData.items.length === 0) {
      return createErrorResponse("Video not found", 404)
    }

    const video = videoData.items[0]
    const channelId = video.snippet.channelId

    // Fetch channel data for avatar
    let channelAvatar = ""
    try {
      const channelController = new AbortController()
      const channelTimeoutId = setTimeout(() => channelController.abort(), 5000) // 5 second timeout
      
      const channelResponse = await fetch(
        `${YOUTUBE_API_BASE}/channels?part=snippet&id=${channelId}&key=${YOUTUBE_API_KEY}`,
        { signal: channelController.signal },
      )
      clearTimeout(channelTimeoutId)

      if (channelResponse.ok) {
        const channelData = await channelResponse.json()
        if (channelData.items && channelData.items.length > 0) {
          channelAvatar = channelData.items[0].snippet?.thumbnails?.default?.url || ""
        }
      }
    } catch (error: unknown) {
      // Silently fail for channel avatar - not critical
      if (error instanceof Error && error.name !== "AbortError") {
        console.error("Error fetching channel avatar:", error)
      }
    }

    return NextResponse.json({
      video: video,
      channelAvatar: channelAvatar,
    })
  } catch (error: unknown) {
    return handleApiError(error)
  }
}
