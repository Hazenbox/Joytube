import { extractVideoId, extractPlaylistId, isValidVideoId } from "@/utils/youtube-api"

describe("YouTube API Utilities", () => {
  describe("extractVideoId", () => {
    it("should extract video ID from standard YouTube URL", () => {
      const url = "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
      expect(extractVideoId(url)).toBe("dQw4w9WgXcQ")
    })

    it("should extract video ID from youtu.be URL", () => {
      const url = "https://youtu.be/dQw4w9WgXcQ"
      expect(extractVideoId(url)).toBe("dQw4w9WgXcQ")
    })

    it("should extract video ID from shorts URL", () => {
      const url = "https://www.youtube.com/shorts/abc123"
      expect(extractVideoId(url)).toBe("abc123")
    })

    it("should extract video ID from embed URL", () => {
      const url = "https://www.youtube.com/embed/dQw4w9WgXcQ"
      expect(extractVideoId(url)).toBe("dQw4w9WgXcQ")
    })

    it("should return null for invalid URL", () => {
      const url = "https://example.com/video"
      expect(extractVideoId(url)).toBeNull()
    })

    it("should handle URL without protocol", () => {
      const url = "www.youtube.com/watch?v=dQw4w9WgXcQ"
      expect(extractVideoId(url)).toBe("dQw4w9WgXcQ")
    })
  })

  describe("extractPlaylistId", () => {
    it("should extract playlist ID from YouTube playlist URL", () => {
      const url = "https://www.youtube.com/playlist?list=PLrAXtmRdnEQy6nuLMH7P59jJ9kM9x3z7x"
      expect(extractPlaylistId(url)).toBe("PLrAXtmRdnEQy6nuLMH7P59jJ9kM9x3z7x")
    })

    it("should return null for non-playlist URL", () => {
      const url = "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
      expect(extractPlaylistId(url)).toBeNull()
    })
  })

  describe("isValidVideoId", () => {
    it("should validate correct video ID format", () => {
      expect(isValidVideoId("dQw4w9WgXcQ")).toBe(true)
    })

    it("should reject invalid video ID length", () => {
      expect(isValidVideoId("short")).toBe(false)
      expect(isValidVideoId("verylongvideoidthatisnotvalid")).toBe(false)
    })

    it("should reject invalid characters", () => {
      expect(isValidVideoId("dQw4w9WgXc!")).toBe(false)
    })

    it("should handle empty string", () => {
      expect(isValidVideoId("")).toBe(false)
    })
  })
})

