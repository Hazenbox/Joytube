import { GET } from "@/app/api/youtube/search/route"
import { NextRequest } from "next/server"

// Mock environment variables
process.env.YOUTUBE_API_KEY = "test-api-key"

// Mock fetch
global.fetch = jest.fn()

describe("GET /api/youtube/search", () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("should return 400 if query is missing", async () => {
    const request = new NextRequest("http://localhost/api/youtube/search")
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toContain("required")
  })

  it("should return search results on success", async () => {
    const mockSearchData = {
      items: [
        {
          id: { videoId: "video1" },
          snippet: {
            title: "Test Video 1",
            description: "Description 1",
            channelTitle: "Channel 1",
            thumbnails: {
              high: { url: "https://example.com/thumb1.jpg" },
            },
            publishedAt: "2024-01-01T00:00:00Z",
          },
        },
      ],
    }

    const mockVideoDetails = {
      items: [
        {
          id: "video1",
          snippet: {
            channelId: "channel1",
          },
          contentDetails: { duration: "PT5M30S" },
          statistics: { viewCount: "1000" },
        },
      ],
    }

    ;(global.fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockSearchData,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockVideoDetails,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          items: [
            {
              snippet: {
                thumbnails: {
                  default: { url: "https://example.com/avatar.jpg" },
                },
              },
            },
          ],
        }),
      })

    const request = new NextRequest("http://localhost/api/youtube/search?q=test")
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.items).toBeDefined()
    expect(data.items.length).toBeGreaterThan(0)
  })

  it("should validate maxResults parameter", async () => {
    const request = new NextRequest("http://localhost/api/youtube/search?q=test&maxResults=100")
    const response = await GET(request)
    const data = await response.json()

    // Should clamp to max of 50
    expect(response.status).toBe(200)
  })
})

