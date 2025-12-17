import React from "react"
import { render, screen } from "@testing-library/react"
import VideoCard from "@/components/video-card"

const mockVideo = {
  id: "test123",
  title: "Test Video",
  description: "Test Description",
  link: "https://www.youtube.com/watch?v=test123",
  thumbnail: "https://example.com/thumb.jpg",
  channel: "Test Channel",
  views: "1,000",
  timestamp: new Date().toISOString(),
  duration: "5:00",
  contentType: "video" as const,
  isShorts: false,
}

describe("VideoCard", () => {
  it("should render video information", () => {
    render(<VideoCard video={mockVideo} />)

    expect(screen.getByText("Test Video")).toBeInTheDocument()
    expect(screen.getByText("Test Channel")).toBeInTheDocument()
  })

  it("should display thumbnail", () => {
    render(<VideoCard video={mockVideo} />)

    const thumbnail = screen.getByAltText("Test Video")
    expect(thumbnail).toBeInTheDocument()
    expect(thumbnail).toHaveAttribute("src", expect.stringContaining("thumb.jpg"))
  })

  it("should display duration for regular videos", () => {
    render(<VideoCard video={mockVideo} />)

    expect(screen.getByText("5:00")).toBeInTheDocument()
  })

  it("should handle missing thumbnail gracefully", () => {
    const videoWithoutThumb = { ...mockVideo, thumbnail: "" }
    render(<VideoCard video={videoWithoutThumb} />)

    expect(screen.getByText("Test Video")).toBeInTheDocument()
  })
})

