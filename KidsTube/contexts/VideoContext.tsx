"use client"

import type React from "react"

import { createContext, useContext, useState, useEffect, useCallback } from "react"
import { fetchVideoDataAPI, fetchPlaylistDataAPI } from "@/utils/youtube-api"
import { YouTubeAPIError } from "../utils/errors"
import type { Video, Channel, ContentCounts, ContentFilter } from "../types"
import { debounce } from "../utils/debounce"

interface VideoContextType {
  videos: Video[]
  channels: Channel[]
  addVideo: (videoData: Omit<Video, "id" | "addedAt">) => Promise<void>
  editVideo: (id: string, videoData: Omit<Video, "id" | "addedAt">) => void
  deleteVideo: (id: string) => void
  addChannel: (channelData: Omit<Channel, "id" | "addedAt">) => Promise<void>
  editChannel: (id: string, channelData: Omit<Channel, "id" | "addedAt">) => Promise<void>
  deleteChannel: (id: string) => void
  getVideosByFilter: (filter: ContentFilter) => Video[]
  getShorts: () => Video[]
  getVideosOnly: () => Video[]
  getPlaylistsOnly: () => Video[]
  getChannelsOnly: () => Channel[]
  getShortsOnly: () => Video[]
  getVideosFromChannels: () => Video[]
  getShortsFromChannels: () => Video[]
  getHomePageContent: () => Video[]
  getShortsPageContent: () => Video[]
  getHomePageContentPaginated: (page: number, pageSize: number) => Video[]
  getShortsPageContentPaginated: (page: number, pageSize: number) => Video[]
  getContentCounts: () => ContentCounts
  shuffleAllContent: () => void
  restoreShuffledOrder: () => Video[]
}

const VideoContext = createContext<VideoContextType | undefined>(undefined)

export function VideoProvider({ children }: { children: React.ReactNode }) {
  const [videos, setVideos] = useState<Video[]>([])
  const [channels, setChannels] = useState<Channel[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isShuffled, setIsShuffled] = useState(false)
  const [shuffledOrder, setShuffledOrder] = useState<string[]>([])

  useEffect(() => {
    const savedVideos = localStorage.getItem("kidstube-videos")
    if (savedVideos) {
      setVideos(JSON.parse(savedVideos))
    }

    const savedChannels = localStorage.getItem("kidstube-channels")
    if (savedChannels) {
      setChannels(JSON.parse(savedChannels))
    }

    const savedShuffledOrder = localStorage.getItem("kidstube-shuffled-order")
    const savedIsShuffled = localStorage.getItem("kidstube-is-shuffled")

    if (savedShuffledOrder && savedIsShuffled === "true") {
      setShuffledOrder(JSON.parse(savedShuffledOrder))
      setIsShuffled(true)
    }
  }, [])

  const debouncedSaveToStorage = useCallback(
    debounce((key: string, data: any) => {
      try {
        localStorage.setItem(key, JSON.stringify(data))
      } catch (error) {
        console.error(`Failed to save ${key} to localStorage:`, error)
      }
    }, 300),
    [],
  )

  const saveVideos = useCallback(
    (newVideos: Video[]) => {
      setVideos(newVideos)
      debouncedSaveToStorage("kidstube-videos", newVideos)
    },
    [debouncedSaveToStorage],
  )

  const saveChannels = useCallback(
    (newChannels: Channel[]) => {
      setChannels(newChannels)
      debouncedSaveToStorage("kidstube-channels", newChannels)
    },
    [debouncedSaveToStorage],
  )

  const addVideo = async (
    videoData: Omit<Video, "id" | "addedAt">,
    onSuccess?: (count: number) => void,
  ): Promise<void> => {
    setIsLoading(true)

    try {
      let newVideos: Video[] = []

      if (videoData.contentType === "video" || videoData.contentType === "shorts") {
        let urlToProcess = videoData.link
        if (!urlToProcess.startsWith("http://") && !urlToProcess.startsWith("https://")) {
          urlToProcess = "https://" + urlToProcess
        }

        if (!urlToProcess.includes("youtube.com") && !urlToProcess.includes("youtu.be")) {
          throw new Error("Please enter a valid YouTube URL")
        }

        try {
          const youtubeData = await fetchVideoDataAPI(urlToProcess)

          let isShorts = false

          if (videoData.contentType === "shorts") {
            isShorts = true
          } else if (videoData.contentType === "video") {
            isShorts = false
          } else {
            isShorts =
              urlToProcess.includes("/shorts/") ||
              urlToProcess.includes("&t=") ||
              (youtubeData.duration ? isShortDuration(youtubeData.duration) : false)
          }

          const newVideo: Video = {
            ...videoData,
            title: youtubeData.title,
            description: youtubeData.description,
            thumbnail: youtubeData.thumbnail,
            channel: youtubeData.channel,
            duration: youtubeData.duration,
            views: youtubeData.views,
            timestamp: youtubeData.publishedAt,
            channelAvatar: youtubeData.channelAvatar,
            contentType: isShorts ? "shorts" : "video",
            isShorts: isShorts,
            id: Date.now().toString(),
            addedAt: new Date().toISOString(),
          }

          newVideos = [newVideo]
        } catch (error) {
          if (error instanceof YouTubeAPIError) {
            throw error
          }
          throw new Error("Failed to fetch video data. Please check the URL and try again.")
        }
      } else if (videoData.contentType === "playlist") {
        let urlToProcess = videoData.link
        if (!urlToProcess.startsWith("http://") && !urlToProcess.startsWith("https://")) {
          urlToProcess = "https://" + urlToProcess
        }

        if (!urlToProcess.includes("youtube.com/playlist")) {
          throw new Error("Please enter a valid YouTube playlist URL")
        }

        try {
          const playlistData = await fetchPlaylistDataAPI(urlToProcess)

          if (playlistData.videos && playlistData.videos.length > 0) {
            newVideos = playlistData.videos.map((video) => ({
              ...video,
              link: videoData.link,
              contentType: "playlist" as const,
              isShorts: false,
              timestamp: video.publishedAt || new Date().toISOString(),
              id: Date.now().toString() + Math.random(),
              addedAt: new Date().toISOString(),
            }))
          } else {
            throw new Error("No videos found in playlist or playlist is empty")
          }
        } catch (error) {
          if (error instanceof YouTubeAPIError) {
            throw error
          }
          throw new Error("Failed to fetch playlist data. Please check the URL and try again.")
        }
      } else if (videoData.contentType === "channel") {
        let urlToProcess = videoData.link
        if (!urlToProcess.startsWith("http://") && !urlToProcess.startsWith("https://")) {
          urlToProcess = "https://" + urlToProcess
        }

        if (
          !urlToProcess.includes("youtube.com/channel") &&
          !urlToProcess.includes("youtube.com/c/") &&
          !urlToProcess.includes("youtube.com/@")
        ) {
          throw new Error("Please enter a valid YouTube channel URL")
        }

        let channelId = urlToProcess
        if (urlToProcess.includes("/channel/")) {
          channelId = urlToProcess.split("/channel/")[1].split("?")[0]
        } else if (urlToProcess.includes("/c/")) {
          channelId = urlToProcess.split("/c/")[1].split("?")[0]
        } else if (urlToProcess.includes("/@")) {
          channelId = urlToProcess.split("/@")[1].split("?")[0]
        }

        const newVideo: Video = {
          ...videoData,
          title: `Channel: ${channelId}`,
          description: "YouTube channel",
          thumbnail: "",
          channel: channelId,
          duration: "N/A",
          views: "N/A",
          timestamp: new Date().toISOString(),
          channelAvatar: "",
          contentType: "channel",
          isShorts: false,
          id: Date.now().toString(),
          addedAt: new Date().toISOString(),
        }

        newVideos = [newVideo]
      }

      if (newVideos.length === 0) {
        throw new Error("No content was processed. Please check your input.")
      }

      const updatedVideos = [...videos, ...newVideos]
      saveVideos(updatedVideos)

      if (onSuccess) {
        onSuccess(newVideos.length)
      }
    } catch (error) {
      console.error("Error adding video:", error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const editVideo = (id: string, videoData: Omit<Video, "id" | "addedAt">) => {
    const updatedVideos = videos.map((video) => (video.id === id ? { ...video, ...videoData } : video))
    saveVideos(updatedVideos)
  }

  const deleteVideo = (id: string) => {
    const updatedVideos = videos.filter((video) => video.id !== id)
    saveVideos(updatedVideos)
  }

  const addChannel = async (channelData: Omit<Channel, "id" | "addedAt">) => {
    try {
      // Extract channel ID from URL if it's a YouTube channel URL
      let channelId = channelData.channelUrl
      if (channelData.channelUrl.includes("youtube.com/channel/")) {
        channelId = channelData.channelUrl.split("/channel/")[1]?.split("?")[0] || channelData.channelUrl
      } else if (
        channelData.channelUrl.includes("youtube.com/c/") ||
        channelData.channelUrl.includes("youtube.com/user/")
      ) {
        channelId = channelData.channelUrl
      }

      const newChannel: Channel = {
        ...channelData,
        id: Date.now().toString(),
        addedAt: new Date().toISOString(),
      }

      saveChannels([...channels, newChannel])
    } catch (error) {
      console.error("Error adding channel:", error)
      // Fallback to basic data if processing fails
      const newChannel: Channel = {
        ...channelData,
        id: Date.now().toString(),
        addedAt: new Date().toISOString(),
      }
      saveChannels([...channels, newChannel])
    }
  }

  const editChannel = async (id: string, channelData: Omit<Channel, "id" | "addedAt">) => {
    const updatedChannels = channels.map((channel) => (channel.id === id ? { ...channel, ...channelData } : channel))
    saveChannels(updatedChannels)
  }

  const deleteChannel = (id: string) => {
    const updatedChannels = channels.filter((channel) => channel.id !== id)
    saveChannels(updatedChannels)
  }

  const getVideosByFilter = useCallback(
    (filter: ContentFilter): Video[] => {
      switch (filter) {
        case "today":
          const today = new Date()
          const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate())
          return videos.filter((video) => new Date(video.addedAt) >= startOfDay)
        case "continue":
        case "unwatched":
        case "all":
        default:
          return videos
      }
    },
    [videos],
  )

  const getShorts = (): Video[] => {
    // Return only shorts content
    return videos.filter((video) => video.contentType === "shorts" || video.isShorts)
  }

  const getVideosOnly = (): Video[] => {
    return videos.filter((video) => video.contentType === "video")
  }

  const getPlaylistsOnly = (): Video[] => {
    return videos.filter((video) => video.contentType === "playlist")
  }

  const getChannelsOnly = (): Channel[] => {
    return channels.filter((channel) => channel.id !== "0")
  }

  const getShortsOnly = (): Video[] => {
    return videos.filter((video) => video.contentType === "shorts" || video.isShorts)
  }

  const getVideosFromChannels = (): Video[] => {
    // Get all videos that are from channels (not direct additions)
    const channelVideos = videos.filter(
      (video) =>
        video.contentType === "video" &&
        channels.some(
          (channel) => channel.channelUrl.includes(video.channel) || video.channel.includes(channel.channelUrl),
        ),
    )
    return channelVideos
  }

  const getShortsFromChannels = (): Video[] => {
    // Get all shorts that are from channels
    const channelShorts = videos.filter(
      (video) =>
        (video.contentType === "shorts" || video.isShorts) &&
        channels.some(
          (channel) => channel.channelUrl.includes(video.channel) || video.channel.includes(channel.channelUrl),
        ),
    )
    return channelShorts
  }

  const getHomePageContent = (): Video[] => {
    const regularVideos = getVideosOnly()
    const playlists = getPlaylistsOnly()
    const channelVideos = getVideosFromChannels()

    const allContent = [...regularVideos, ...playlists, ...channelVideos]

    // If content is shuffled, maintain that order
    if (isShuffled && shuffledOrder.length > 0) {
      const shuffledContent = shuffledOrder
        .map((id) => allContent.find((item) => item.id === id))
        .filter((item) => item !== undefined) as Video[]

      return shuffledContent
    }

    // Otherwise, sort by added date (newest first)
    return allContent.sort((a, b) => {
      const dateA = new Date(a.addedAt).getTime()
      const dateB = new Date(b.addedAt).getTime()
      return dateB - dateA
    })
  }

  const getShortsPageContent = (): Video[] => {
    const regularShorts = getShortsOnly()
    const channelShorts = getShortsFromChannels()

    const allShorts = [...regularShorts, ...channelShorts]

    // If content is shuffled, maintain that order for shorts
    if (isShuffled && shuffledOrder.length > 0) {
      const shuffledShorts = shuffledOrder
        .map((id) => allShorts.find((item) => item.id === id))
        .filter((item) => item !== undefined) as Video[]

      return shuffledShorts
    }

    // Otherwise, sort by added date (newest first)
    return allShorts.sort((a, b) => {
      const dateA = new Date(a.addedAt).getTime()
      const dateB = new Date(b.addedAt).getTime()
      return dateB - dateA
    })
  }

  const getHomePageContentPaginated = (page = 1, pageSize = 50): Video[] => {
    const allContent = getHomePageContent()
    const startIndex = (page - 1) * pageSize
    const endIndex = startIndex + pageSize
    return allContent.slice(startIndex, endIndex)
  }

  const getShortsPageContentPaginated = (page = 1, pageSize = 50): Video[] => {
    const allShorts = getShortsPageContent()
    const startIndex = (page - 1) * pageSize
    const endIndex = startIndex + pageSize
    return allShorts.slice(startIndex, endIndex)
  }

  const getContentCounts = useCallback((): ContentCounts => {
    return {
      totalVideos: videos.length,
      regularVideos: getVideosOnly().length,
      playlists: getPlaylistsOnly().length,
      channelVideos: getVideosFromChannels().length,
      totalShorts: getShortsOnly().length,
      channelShorts: getShortsFromChannels().length,
      totalChannels: channels.length,
      homePageTotal: getHomePageContent().length,
      shortsPageTotal: getShortsPageContent().length,
    }
  }, [videos, channels])

  const shuffleAllContent = () => {
    const shuffledVideos = [...videos]

    // Fisher-Yates shuffle algorithm
    for (let i = shuffledVideos.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[shuffledVideos[i], shuffledVideos[j]] = [shuffledVideos[j], shuffledVideos[i]]
    }

    const newShuffledOrder = shuffledVideos.map((video) => video.id)

    setVideos(shuffledVideos)
    setIsShuffled(true)
    setShuffledOrder(newShuffledOrder)

    localStorage.setItem("kidstube-videos", JSON.stringify(shuffledVideos))
    localStorage.setItem("kidstube-shuffled-order", JSON.stringify(newShuffledOrder))
    localStorage.setItem("kidstube-is-shuffled", "true")
  }

  const restoreShuffledOrder = () => {
    if (shuffledOrder.length > 0) {
      const restoredVideos = shuffledOrder.map((id) => videos.find((video) => video.id === id))
      if (restoredVideos.every((video) => video !== undefined)) {
        setVideos(restoredVideos as Video[])
        return restoredVideos as Video[]
      }
    }
    return []
  }

  return (
    <VideoContext.Provider
      value={{
        videos,
        channels,
        addVideo,
        editVideo,
        deleteVideo,
        addChannel,
        editChannel,
        deleteChannel,
        getVideosByFilter,
        getShorts,
        getVideosOnly,
        getPlaylistsOnly,
        getChannelsOnly,
        getShortsOnly,
        getVideosFromChannels,
        getShortsFromChannels,
        getHomePageContent,
        getShortsPageContent,
        getHomePageContentPaginated,
        getShortsPageContentPaginated,
        getContentCounts,
        shuffleAllContent,
        restoreShuffledOrder,
      }}
    >
      {children}
    </VideoContext.Provider>
  )
}

export function useVideos() {
  const context = useContext(VideoContext)
  if (context === undefined) {
    throw new Error("useVideos must be used within a VideoProvider")
  }
  return context
}

// Helper function to determine if a video is shorts based on duration
function isShortDuration(duration: string): boolean {
  if (!duration) return false

  if (duration.includes("PT")) {
    const minutes = duration.match(/(\d+)M/)?.[1] || "0"
    const seconds = duration.match(/(\d+)S/)?.[1] || "0"
    const totalSeconds = Number.parseInt(minutes) * 60 + Number.parseInt(seconds)
    return totalSeconds < 600
  } else if (duration.includes(":")) {
    const parts = duration.split(":")
    if (parts.length === 2) {
      const minutes = Number.parseInt(parts[0])
      return minutes < 10
    } else if (parts.length === 3) {
      const hours = Number.parseInt(parts[0])
      const minutes = Number.parseInt(parts[1])
      return hours === 0 && minutes < 10
    }
  }

  return false
}
