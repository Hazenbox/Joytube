import { GET } from "@/app/api/youtube/video/route"
import { NextRequest } from "next/server"

// Mock environment variables
process.env.YOUTUBE_API_KEY = "test-api-key"

// Mock fetch
global.fetch = jest.fn()

describe("GET /api/youtube/video", () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("should return 400 if videoId is missing", async () => {
    const request = new NextRequest("http://localhost/api/youtube/video")
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toContain("required")
  })

  it("should return 500 if API key is not configured", async () => {
    const originalKey = process.env.YOUTUBE_API_KEY
    delete process.env.YOUTUBE_API_KEY

    const request = new NextRequest("http://localhost/api/youtube/video?videoId=test123")
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.error).toContain("not configured")

    process.env.YOUTUBE_API_KEY = originalKey
  })

  it("should return 404 if video is not found", async () => {
    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ items: [] }),
    })

    const request = new NextRequest("http://localhost/api/youtube/video?videoId=invalid123")
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(404)
    expect(data.error).toBe("Video not found")
  })

  it("should return video data on success", async () => {
    const mockVideoData = {
      items: [
        {
          id: "test123",
          snippet: {
            title: "Test Video",
            description: "Test Description",
            channelId: "channel123",
            thumbnails: {
              high: { url: "https://example.com/thumb.jpg" },
            },
          },
          contentDetails: { duration: "PT5M30S" },
          statistics: { viewCount: "1000" },
        },
      ],
    }

    const mockChannelData = {
      items: [
        {
          snippet: {
            thumbnails: {
              default: { url: "https://example.com/avatar.jpg" },
            },
          },
        },
      ],
    }

    ;(global.fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockVideoData,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockChannelData,
      })

    const request = new NextRequest("http://localhost/api/youtube/video?videoId=test123")
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.video).toBeDefined()
    expect(data.video.id).toBe("test123")
  })

  it("should handle timeout errors", async () => {
    ;(global.fetch as jest.Mock).mockImplementation(() => {
      return new Promise((_, reject) => {
        setTimeout(() => {
          const error = new Error("Aborted")
          error.name = "AbortError"
          reject(error)
        }, 100)
      })
    })

    const request = new NextRequest("http://localhost/api/youtube/video?videoId=test123")
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(408)
    expect(data.error).toContain("timeout")
  })
})

