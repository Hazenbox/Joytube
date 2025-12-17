import { renderHook, act } from "@testing-library/react"
import { VideoProvider, useVideo } from "@/contexts/VideoContext"
import type { Video } from "@/types"

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString()
    },
    removeItem: (key: string) => {
      delete store[key]
    },
    clear: () => {
      store = {}
    },
  }
})()

Object.defineProperty(window, "localStorage", {
  value: localStorageMock,
})

describe("VideoContext", () => {
  beforeEach(() => {
    localStorageMock.clear()
  })

  it("provides initial empty state", () => {
    const { result } = renderHook(() => useVideo(), {
      wrapper: VideoProvider,
    })

    expect(result.current.videos).toEqual([])
    expect(result.current.channels).toEqual([])
  })

  it("adds a video successfully", () => {
    const { result } = renderHook(() => useVideo(), {
      wrapper: VideoProvider,
    })

    const mockVideo: Video = {
      id: "test-1",
      title: "Test Video",
      thumbnail: "https://example.com/thumb.jpg",
      channelTitle: "Test Channel",
      channelId: "channel-1",
      duration: "PT10M",
      viewCount: "1000",
      publishedAt: "2024-01-01T00:00:00Z",
      description: "Test description",
    }

    act(() => {
      result.current.addVideo(mockVideo)
    })

    expect(result.current.videos).toHaveLength(1)
    expect(result.current.videos[0]).toEqual(mockVideo)
  })

  it("deletes a video successfully", () => {
    const { result } = renderHook(() => useVideo(), {
      wrapper: VideoProvider,
    })

    const mockVideo: Video = {
      id: "test-1",
      title: "Test Video",
      thumbnail: "https://example.com/thumb.jpg",
      channelTitle: "Test Channel",
      channelId: "channel-1",
      duration: "PT10M",
      viewCount: "1000",
      publishedAt: "2024-01-01T00:00:00Z",
      description: "Test description",
    }

    act(() => {
      result.current.addVideo(mockVideo)
    })

    expect(result.current.videos).toHaveLength(1)

    act(() => {
      result.current.deleteVideo("test-1")
    })

    expect(result.current.videos).toHaveLength(0)
  })

  it("persists videos to localStorage", () => {
    const { result } = renderHook(() => useVideo(), {
      wrapper: VideoProvider,
    })

    const mockVideo: Video = {
      id: "test-1",
      title: "Test Video",
      thumbnail: "https://example.com/thumb.jpg",
      channelTitle: "Test Channel",
      channelId: "channel-1",
      duration: "PT10M",
      viewCount: "1000",
      publishedAt: "2024-01-01T00:00:00Z",
      description: "Test description",
    }

    act(() => {
      result.current.addVideo(mockVideo)
    })

    // Check if localStorage was called
    const stored = localStorageMock.getItem("kidstube_videos")
    expect(stored).toBeTruthy()

    const parsed = JSON.parse(stored!)
    expect(parsed).toHaveLength(1)
    expect(parsed[0].id).toBe("test-1")
  })
})
