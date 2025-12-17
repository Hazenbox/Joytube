import { formatDuration, formatViewCount, formatPublishedDate } from "@/utils/youtube-api"

describe("YouTube API Utils", () => {
  describe("formatDuration", () => {
    it("formats hours, minutes, and seconds correctly", () => {
      expect(formatDuration("PT1H30M45S")).toBe("1:30:45")
    })

    it("formats minutes and seconds correctly", () => {
      expect(formatDuration("PT10M30S")).toBe("10:30")
    })

    it("formats seconds only correctly", () => {
      expect(formatDuration("PT45S")).toBe("0:45")
    })

    it("handles zero padding for seconds", () => {
      expect(formatDuration("PT5M5S")).toBe("5:05")
    })

    it("returns 0:00 for invalid duration", () => {
      expect(formatDuration("INVALID")).toBe("0:00")
    })
  })

  describe("formatViewCount", () => {
    it("formats thousands with K suffix", () => {
      expect(formatViewCount("1500")).toBe("1.5K")
      expect(formatViewCount("10000")).toBe("10K")
    })

    it("formats millions with M suffix", () => {
      expect(formatViewCount("1500000")).toBe("1.5M")
      expect(formatViewCount("10000000")).toBe("10M")
    })

    it("formats billions with B suffix", () => {
      expect(formatViewCount("1500000000")).toBe("1.5B")
    })

    it("returns original number for small values", () => {
      expect(formatViewCount("999")).toBe("999")
    })
  })

  describe("formatPublishedDate", () => {
    it('formats recent dates as "X days ago"', () => {
      const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
      expect(formatPublishedDate(twoDaysAgo)).toContain("days ago")
    })

    it('formats dates within a month as "X weeks ago"', () => {
      const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
      expect(formatPublishedDate(twoWeeksAgo)).toContain("ago")
    })

    it('formats old dates as "X months ago" or "X years ago"', () => {
      const sixMonthsAgo = new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString()
      expect(formatPublishedDate(sixMonthsAgo)).toContain("ago")
    })
  })
})
