import { videoIdSchema, playlistIdSchema, searchQuerySchema } from "@/lib/validations"

describe("Validation Schemas", () => {
  describe("videoIdSchema", () => {
    it("should validate correct video ID", () => {
      const result = videoIdSchema.safeParse("dQw4w9WgXcQ")
      expect(result.success).toBe(true)
    })

    it("should reject empty string", () => {
      const result = videoIdSchema.safeParse("")
      expect(result.success).toBe(false)
    })

    it("should reject too long video ID", () => {
      const result = videoIdSchema.safeParse("a".repeat(51))
      expect(result.success).toBe(false)
    })
  })

  describe("playlistIdSchema", () => {
    it("should validate correct playlist ID", () => {
      const result = playlistIdSchema.safeParse("PLrAXtmRdnEQy6nuLMH7P59jJ9kM9x3z7x")
      expect(result.success).toBe(true)
    })

    it("should reject empty string", () => {
      const result = playlistIdSchema.safeParse("")
      expect(result.success).toBe(false)
    })
  })

  describe("searchQuerySchema", () => {
    it("should validate correct search query", () => {
      const result = searchQuerySchema.safeParse({ q: "test query", maxResults: "10" })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.maxResults).toBe(10)
      }
    })

    it("should reject empty query", () => {
      const result = searchQuerySchema.safeParse({ q: "", maxResults: "10" })
      expect(result.success).toBe(false)
    })

    it("should clamp maxResults to 50", () => {
      const result = searchQuerySchema.safeParse({ q: "test", maxResults: "100" })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.maxResults).toBeLessThanOrEqual(50)
      }
    })
  })
})

