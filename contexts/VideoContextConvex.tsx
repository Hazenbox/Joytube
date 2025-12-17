"use client"

// This is a Convex-integrated version of VideoContext
// To use it, replace VideoProvider with VideoProviderConvex in app/layout.tsx

import type React from "react"
import { createContext, useContext, useState, useEffect, useCallback } from "react"
import { useQuery, useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Id } from "@/convex/_generated/dataModel"
import { fetchVideoDataAPI, fetchPlaylistDataAPI } from "@/utils/youtube-api"

export interface Video {
  id: string
  title: string
  description: string
  link: string
  thumbnail: string
  addedAt: string
  channel: string
  views: string
  timestamp: string
  duration: string
  channelAvatar?: string
  contentType: "video" | "playlist" | "shorts" | "channel"
  isShorts: boolean
}

export interface Channel {
  id: string
  name: string
  avatar: string
  subscriberCount: string
  videoCount: string
  description: string
  addedAt: string
  channelUrl: string
}

// Helper function to convert Convex video to Video type
function convexVideoToVideo(convexVideo: any): Video {
  return {
    id: convexVideo._id,
    title: convexVideo.title,
    description: convexVideo.description,
    link: convexVideo.link,
    thumbnail: convexVideo.thumbnail,
    addedAt: convexVideo.addedAt,
    channel: convexVideo.channel,
    views: convexVideo.views,
    timestamp: convexVideo.timestamp,
    duration: convexVideo.duration,
    channelAvatar: convexVideo.channelAvatar,
    contentType: convexVideo.contentType,
    isShorts: convexVideo.isShorts,
  }
}

// Helper function to convert Convex channel to Channel type
function convexChannelToChannel(convexChannel: any): Channel {
  return {
    id: convexChannel._id,
    name: convexChannel.name,
    avatar: convexChannel.avatar,
    subscriberCount: convexChannel.subscriberCount,
    videoCount: convexChannel.videoCount,
    description: convexChannel.description,
    addedAt: convexChannel.addedAt,
    channelUrl: convexChannel.channelUrl,
  }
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

interface VideoContextType {
  videos: Video[]
  channels: Channel[]
  addVideo: (videoData: Omit<Video, "id" | "addedAt">) => Promise<void>
  editVideo: (id: string, videoData: Omit<Video, "id" | "addedAt">) => void
  deleteVideo: (id: string) => void
  addChannel: (channelData: Omit<Channel, "id" | "addedAt">) => Promise<void>
  editChannel: (id: string, channelData: Omit<Channel, "id" | "addedAt">) => Promise<void>
  deleteChannel: (id: string) => void
  getVideosByFilter: (filter: string) => Video[]
  getShorts: () => Video[]
  getSubscriptions: () => Video[]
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
  getContentCounts: () => {
    totalVideos: number
    regularVideos: number
    playlists: number
    channelVideos: number
    totalShorts: number
    channelShorts: number
    totalChannels: number
    homePageTotal: number
    shortsPageTotal: number
  }
  shuffleAllContent: () => void
  restoreShuffledOrder: () => Video[]
}

const VideoContext = createContext<VideoContextType | undefined>(undefined)

export function VideoProviderConvex({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(false)
  const [isShuffled, setIsShuffled] = useState(false)
  const [shuffledOrder, setShuffledOrder] = useState<string[]>([])

  // Convex queries
  const convexVideos = useQuery(api.videos.getAll) || []
  const convexChannels = useQuery(api.channels.getAll) || []

  // Convex mutations
  const addVideoMutation = useMutation(api.videos.add)
  const updateVideoMutation = useMutation(api.videos.update)
  const deleteVideoMutation = useMutation(api.videos.remove)
  const addChannelMutation = useMutation(api.channels.add)
  const updateChannelMutation = useMutation(api.channels.update)
  const deleteChannelMutation = useMutation(api.channels.remove)

  // Convert Convex data to app format
  const videos: Video[] = convexVideos.map(convexVideoToVideo)
  const channels: Channel[] = convexChannels.map(convexChannelToChannel)

  // Helper functions (same as original)
  const getVideosOnly = useCallback(() => {
    return videos.filter((v) => v.contentType === "video" && !v.isShorts)
  }, [videos])

  const getShortsOnly = useCallback(() => {
    return videos.filter((v) => v.isShorts || v.contentType === "shorts")
  }, [videos])

  const getPlaylistsOnly = useCallback(() => {
    return videos.filter((v) => v.contentType === "playlist")
  }, [videos])

  const getChannelsOnly = useCallback(() => {
    return channels
  }, [channels])

  const getVideosByFilter = useCallback(
    (filter: string) => {
      switch (filter) {
        case "videos":
          return getVideosOnly()
        case "shorts":
          return getShortsOnly()
        case "playlists":
          return getPlaylistsOnly()
        case "subscriptions":
          return videos.filter((v) => v.contentType === "channel")
        default:
          return videos
      }
    },
    [videos, getVideosOnly, getShortsOnly, getPlaylistsOnly],
  )

  const getShorts = useCallback(() => {
    return getShortsOnly()
  }, [getShortsOnly])

  const getSubscriptions = useCallback(() => {
    return videos.filter((v) => v.contentType === "channel")
  }, [videos])

  const getVideosFromChannels = useCallback(() => {
    return videos.filter((v) => v.contentType === "channel")
  }, [videos])

  const getShortsFromChannels = useCallback(() => {
    return videos.filter((v) => v.contentType === "channel" && v.isShorts)
  }, [videos])

  const getHomePageContent = useCallback(() => {
    return videos.filter((v) => v.contentType === "video" || v.contentType === "playlist" || v.contentType === "shorts")
  }, [videos])

  const getShortsPageContent = useCallback(() => {
    return getShortsOnly()
  }, [getShortsOnly])

  const getHomePageContentPaginated = useCallback(
    (page: number, pageSize: number) => {
      const allContent = getHomePageContent()
      const startIndex = (page - 1) * pageSize
      const endIndex = startIndex + pageSize
      return allContent.slice(startIndex, endIndex)
    },
    [getHomePageContent],
  )

  const getShortsPageContentPaginated = useCallback(
    (page: number, pageSize: number) => {
      const allShorts = getShortsPageContent()
      const startIndex = (page - 1) * pageSize
      const endIndex = startIndex + pageSize
      return allShorts.slice(startIndex, endIndex)
    },
    [getShortsPageContent],
  )

  const getContentCounts = useCallback(() => {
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
  }, [
    videos,
    channels,
    getVideosOnly,
    getPlaylistsOnly,
    getShortsOnly,
    getVideosFromChannels,
    getShortsFromChannels,
    getHomePageContent,
    getShortsPageContent,
  ])

  const addVideo = async (videoData: Omit<Video, "id" | "addedAt">, onSuccess?: (count: number) => void) => {
    setIsLoading(true)

    try {
      let videosToAdd: Omit<Video, "id" | "addedAt">[] = []

      if (videoData.contentType === "video" || videoData.contentType === "shorts") {
        let urlToProcess = videoData.link
        if (!urlToProcess.startsWith("http://") && !urlToProcess.startsWith("https://")) {
          urlToProcess = "https://" + urlToProcess
        }

        if (!urlToProcess.includes("youtube.com") && !urlToProcess.includes("youtu.be")) {
          throw new Error("Please enter a valid YouTube URL")
        }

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

        const newVideo: Omit<Video, "id" | "addedAt"> = {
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
        }

        videosToAdd = [newVideo]
      } else if (videoData.contentType === "playlist") {
        let urlToProcess = videoData.link
        if (!urlToProcess.startsWith("http://") && !urlToProcess.startsWith("https://")) {
          urlToProcess = "https://" + urlToProcess
        }

        if (!urlToProcess.includes("youtube.com/playlist")) {
          throw new Error("Please enter a valid YouTube playlist URL")
        }

        const playlistData = await fetchPlaylistDataAPI(urlToProcess)

        if (playlistData.videos && playlistData.videos.length > 0) {
          videosToAdd = playlistData.videos.map((video: any) => ({
            ...video,
            contentType: "playlist" as const,
            isShorts: false,
          }))
        } else {
          throw new Error("No videos found in playlist or playlist is empty")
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

        const newVideo: Omit<Video, "id" | "addedAt"> = {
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
        }

        videosToAdd = [newVideo]
      }

      if (videosToAdd.length === 0) {
        throw new Error("No content was processed. Please check your input.")
      }

      // Add videos to Convex
      for (const video of videosToAdd) {
        await addVideoMutation({
          title: video.title,
          description: video.description,
          link: video.link,
          thumbnail: video.thumbnail,
          channel: video.channel,
          views: video.views,
          timestamp: video.timestamp,
          duration: video.duration,
          channelAvatar: video.channelAvatar,
          contentType: video.contentType,
          isShorts: video.isShorts,
        })
      }

      if (onSuccess) {
        onSuccess(videosToAdd.length)
      }
    } catch (error) {
      console.error("Error adding video:", error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const editVideo = (id: string, videoData: Omit<Video, "id" | "addedAt">) => {
    updateVideoMutation({
      id: id as Id<"videos">,
      title: videoData.title,
      description: videoData.description,
      link: videoData.link,
      thumbnail: videoData.thumbnail,
      channel: videoData.channel,
      views: videoData.views,
      timestamp: videoData.timestamp,
      duration: videoData.duration,
      channelAvatar: videoData.channelAvatar,
      contentType: videoData.contentType,
      isShorts: videoData.isShorts,
    })
  }

  const deleteVideo = (id: string) => {
    deleteVideoMutation({ id: id as Id<"videos"> })
  }

  const addChannel = async (channelData: Omit<Channel, "id" | "addedAt">) => {
    try {
      await addChannelMutation({
        name: channelData.name,
        avatar: channelData.avatar,
        subscriberCount: channelData.subscriberCount,
        videoCount: channelData.videoCount,
        description: channelData.description,
        channelUrl: channelData.channelUrl,
      })
    } catch (error) {
      console.error("❌ Error adding channel:", error)
      throw error
    }
  }

  const editChannel = async (id: string, channelData: Omit<Channel, "id" | "addedAt">) => {
    await updateChannelMutation({
      id: id as Id<"channels">,
      name: channelData.name,
      avatar: channelData.avatar,
      subscriberCount: channelData.subscriberCount,
      videoCount: channelData.videoCount,
      description: channelData.description,
      channelUrl: channelData.channelUrl,
    })
  }

  const deleteChannel = (id: string) => {
    deleteChannelMutation({ id: id as Id<"channels"> })
  }

  const shuffleArray = (array: any[]): any[] => {
    const shuffled = [...array]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  }

  const shuffleAllContent = () => {
    const shuffledVideos = shuffleArray(videos)
    const newShuffledOrder = shuffledVideos.map((video) => video.id)
    setIsShuffled(true)
    setShuffledOrder(newShuffledOrder)
    // Note: Shuffling is client-side only for display, actual order in Convex remains unchanged
  }

  const restoreShuffledOrder = () => {
    if (shuffledOrder.length > 0) {
      const restoredVideos = shuffledOrder.map((id) => videos.find((video) => video.id === id))
      if (restoredVideos.every((video) => video !== undefined)) {
        setIsShuffled(false)
        setShuffledOrder([])
        return restoredVideos as Video[]
      }
    }
    return []
  }

  const value: VideoContextType = {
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
    getSubscriptions,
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
  }

  return <VideoContext.Provider value={value}>{children}</VideoContext.Provider>
}

export function useVideos() {
  const context = useContext(VideoContext)
  if (context === undefined) {
    throw new Error("useVideos must be used within a VideoProvider")
  }
  return context
}

