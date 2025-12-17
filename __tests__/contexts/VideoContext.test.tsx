import { renderHook, act } from "@testing-library/react"
import { VideoProvider, useVideos } from "@/contexts/VideoContext"
import React from "react"

// Mock the YouTube API functions
jest.mock("@/utils/youtube-api", () => ({
  fetchVideoDataAPI: jest.fn(),
  fetchPlaylistDataAPI: jest.fn(),
}))

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <VideoProvider>{children}</VideoProvider>
)

describe("VideoContext", () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear()
  })

  it("should provide initial empty state", () => {
    const { result } = renderHook(() => useVideos(), { wrapper })
    
    expect(result.current.videos).toEqual([])
    expect(result.current.channels).toEqual([])
  })

  it("should add a video", async () => {
    const { result } = renderHook(() => useVideos(), { wrapper })

    const videoData = {
      title: "Test Video",
      description: "Test Description",
      link: "https://www.youtube.com/watch?v=test123",
      thumbnail: "https://example.com/thumb.jpg",
      channel: "Test Channel",
      views: "1000",
      timestamp: new Date().toISOString(),
      duration: "5:00",
      contentType: "video" as const,
      isShorts: false,
    }

    await act(async () => {
      await result.current.addVideo(videoData)
    })

    expect(result.current.videos).toHaveLength(1)
    expect(result.current.videos[0].title).toBe("Test Video")
  })

  it("should delete a video", async () => {
    const { result } = renderHook(() => useVideos(), { wrapper })

    const videoData = {
      title: "Test Video",
      description: "Test Description",
      link: "https://www.youtube.com/watch?v=test123",
      thumbnail: "https://example.com/thumb.jpg",
      channel: "Test Channel",
      views: "1000",
      timestamp: new Date().toISOString(),
      duration: "5:00",
      contentType: "video" as const,
      isShorts: false,
    }

    await act(async () => {
      await result.current.addVideo(videoData)
    })

    const videoId = result.current.videos[0].id

    act(() => {
      result.current.deleteVideo(videoId)
    })

    expect(result.current.videos).toHaveLength(0)
  })

  it("should filter videos correctly", async () => {
    const { result } = renderHook(() => useVideos(), { wrapper })

    const video1 = {
      title: "Video 1",
      description: "Description 1",
      link: "https://www.youtube.com/watch?v=test1",
      thumbnail: "https://example.com/thumb1.jpg",
      channel: "Channel 1",
      views: "1000",
      timestamp: new Date().toISOString(),
      duration: "5:00",
      contentType: "video" as const,
      isShorts: false,
    }

    const video2 = {
      title: "Short Video",
      description: "Description 2",
      link: "https://www.youtube.com/watch?v=test2",
      thumbnail: "https://example.com/thumb2.jpg",
      channel: "Channel 2",
      views: "2000",
      timestamp: new Date().toISOString(),
      duration: "0:30",
      contentType: "shorts" as const,
      isShorts: true,
    }

    await act(async () => {
      await result.current.addVideo(video1)
      await result.current.addVideo(video2)
    })

    const shorts = result.current.getShortsOnly()
    expect(shorts).toHaveLength(1)
    expect(shorts[0].isShorts).toBe(true)

    const videos = result.current.getVideosOnly()
    expect(videos).toHaveLength(1)
    expect(videos[0].isShorts).toBe(false)
  })
})

