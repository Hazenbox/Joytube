import { type NextRequest, NextResponse } from "next/server"
import { playlistRouteSchema } from "@/lib/validations"
import { handleApiError, validateApiKey, createErrorResponse } from "@/lib/api-errors"

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY
const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const playlistId = searchParams.get("playlistId")

    // Validate input
    const validationResult = playlistRouteSchema.safeParse({ playlistId })
    if (!validationResult.success) {
      return createErrorResponse(
        validationResult.error.errors[0]?.message || "Invalid request",
        400
      )
    }

    const { playlistId: validatedPlaylistId } = validationResult.data

    // Validate API key
    try {
      validateApiKey(YOUTUBE_API_KEY)
    } catch (error) {
      return handleApiError(error)
    }

    // Fetch playlist data with timeout
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout

    let playlistResponse: Response
    try {
      playlistResponse = await fetch(
        `${YOUTUBE_API_BASE}/playlists?part=snippet&id=${validatedPlaylistId}&key=${YOUTUBE_API_KEY}`,
        { signal: controller.signal },
      )
      clearTimeout(timeoutId)
    } catch (error: unknown) {
      clearTimeout(timeoutId)
      return handleApiError(error)
    }

    if (!playlistResponse.ok) {
      const errorData = await playlistResponse.json().catch(() => ({}))
      return createErrorResponse(
        `YouTube API error: ${playlistResponse.status}`,
        playlistResponse.status,
        errorData
      )
    }

    const playlistData = await playlistResponse.json()

    if (!playlistData.items || playlistData.items.length === 0) {
      return createErrorResponse("Playlist not found", 404)
    }

    // Fetch playlist items with timeout
    const itemsController = new AbortController()
    const itemsTimeoutId = setTimeout(() => itemsController.abort(), 10000) // 10 second timeout

    let itemsResponse: Response
    try {
      itemsResponse = await fetch(
        `${YOUTUBE_API_BASE}/playlistItems?part=snippet&playlistId=${validatedPlaylistId}&maxResults=50&key=${YOUTUBE_API_KEY}`,
        { signal: itemsController.signal },
      )
      clearTimeout(itemsTimeoutId)
    } catch (error: unknown) {
      clearTimeout(itemsTimeoutId)
      return handleApiError(error)
    }

    if (!itemsResponse.ok) {
      const errorData = await itemsResponse.json().catch(() => ({}))
      return createErrorResponse(
        `YouTube API error: ${itemsResponse.status}`,
        itemsResponse.status,
        errorData
      )
    }

    const itemsData = await itemsResponse.json()

    return NextResponse.json({
      playlist: playlistData.items[0],
      items: itemsData.items || [],
    })
  } catch (error: unknown) {
    return handleApiError(error)
  }
}
