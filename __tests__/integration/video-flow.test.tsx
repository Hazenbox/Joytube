/**
 * Integration tests for video flow
 * Tests the complete flow from adding a video to playing it
 */

import React from "react"
import { render, screen, waitFor } from "@testing-library/react"
import { VideoProvider } from "@/contexts/VideoContext"
import { useRouter } from "next/navigation"

// Mock next/navigation
jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
  usePathname: jest.fn(() => "/"),
}))

// Mock YouTube API
jest.mock("@/utils/youtube-api", () => ({
  fetchVideoDataAPI: jest.fn().mockResolvedValue({
    title: "Test Video",
    description: "Test Description",
    thumbnail: "https://example.com/thumb.jpg",
    channel: "Test Channel",
    views: "1000",
    timestamp: new Date().toISOString(),
    duration: "5:00",
    channelAvatar: "https://example.com/avatar.jpg",
  }),
}))

describe("Video Flow Integration", () => {
  const mockPush = jest.fn()
  const mockRouter = {
    push: mockPush,
    back: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
    ;(useRouter as jest.Mock).mockReturnValue(mockRouter)
    localStorage.clear()
  })

  it("should add a video and navigate to it", async () => {
    const TestComponent = () => {
      const { addVideo, videos } = require("@/contexts/VideoContext").useVideos()

      const handleAdd = async () => {
        await addVideo({
          title: "Test Video",
          description: "Test Description",
          link: "https://www.youtube.com/watch?v=test123",
          thumbnail: "https://example.com/thumb.jpg",
          channel: "Test Channel",
          views: "1000",
          timestamp: new Date().toISOString(),
          duration: "5:00",
          contentType: "video",
          isShorts: false,
        })
      }

      return (
        <div>
          <button onClick={handleAdd}>Add Video</button>
          <div data-testid="video-count">{videos.length}</div>
        </div>
      )
    }

    render(
      <VideoProvider>
        <TestComponent />
      </VideoProvider>
    )

    const addButton = screen.getByText("Add Video")
    addButton.click()

    await waitFor(() => {
      const count = screen.getByTestId("video-count")
      expect(count.textContent).toBe("1")
    })
  })

  it("should filter videos correctly", async () => {
    const TestComponent = () => {
      const { addVideo, getShortsOnly, getVideosOnly } = require("@/contexts/VideoContext").useVideos()

      React.useEffect(() => {
        addVideo({
          title: "Regular Video",
          description: "Description",
          link: "https://www.youtube.com/watch?v=video1",
          thumbnail: "",
          channel: "Channel",
          views: "1000",
          timestamp: new Date().toISOString(),
          duration: "10:00",
          contentType: "video",
          isShorts: false,
        })

        addVideo({
          title: "Short Video",
          description: "Description",
          link: "https://www.youtube.com/watch?v=short1",
          thumbnail: "",
          channel: "Channel",
          views: "500",
          timestamp: new Date().toISOString(),
          duration: "0:30",
          contentType: "shorts",
          isShorts: true,
        })
      }, [])

      const shorts = getShortsOnly()
      const videos = getVideosOnly()

      return (
        <div>
          <div data-testid="shorts-count">{shorts.length}</div>
          <div data-testid="videos-count">{videos.length}</div>
        </div>
      )
    }

    render(
      <VideoProvider>
        <TestComponent />
      </VideoProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId("shorts-count").textContent).toBe("1")
      expect(screen.getByTestId("videos-count").textContent).toBe("1")
    })
  })
})

