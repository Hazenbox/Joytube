"use client"

import type React from "react"

import { createContext, useContext, useState, useEffect } from "react"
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

// Helper function to generate unique IDs
function generateUniqueId(): string {
  // Use timestamp + random string to ensure uniqueness
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`
}

// Helper function to determine if a video is shorts based on duration
function isShortDuration(duration: string): boolean {
  if (!duration) return false

  // Parse duration like "PT4M13S" or "4:13"
  if (duration.includes("PT")) {
    // ISO 8601 duration format
    const minutes = duration.match(/(\d+)M/)?.[1] || "0"
    const seconds = duration.match(/(\d+)S/)?.[1] || "0"
    const totalSeconds = Number.parseInt(minutes) * 60 + Number.parseInt(seconds)
    return totalSeconds < 600 // Less than 10 minutes
  } else if (duration.includes(":")) {
    // MM:SS or HH:MM:SS format
    const parts = duration.split(":")
    if (parts.length === 2) {
      // MM:SS format
      const minutes = Number.parseInt(parts[0])
      return minutes < 10
    } else if (parts.length === 3) {
      // HH:MM:SS format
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
  editVideo: (id: string, videoData: Omit<Video, "id" | "addedAt">) => Promise<void>
  deleteVideo: (id: string) => Promise<void>
  addChannel: (channelData: Omit<Channel, "id" | "addedAt">) => Promise<void>
  editChannel: (id: string, channelData: Omit<Channel, "id" | "addedAt">) => Promise<void>
  deleteChannel: (id: string) => Promise<void>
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
  shuffleAllContent: () => Promise<void>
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
    // Load data from IndexedDB
    const loadData = async () => {
      const { getItem, migrateFromLocalStorage } = await import("@/lib/idb")
      
      // Check if migration has already been done by checking if data exists in IndexedDB
      const existingVideos = await getItem("kidstube-videos")
      const existingChannels = await getItem("kidstube-channels")
      
      // Only migrate if IndexedDB is empty (first load)
      if (!existingVideos && !existingChannels) {
        // Migrate from localStorage on first load
        await migrateFromLocalStorage([
          "kidstube-videos",
          "kidstube-channels",
          "kidstube-shuffled-order",
          "kidstube-is-shuffled",
        ])
      }

      const savedVideos = await getItem("kidstube-videos")
      if (savedVideos) {
        try {
          const parsed = JSON.parse(savedVideos)
          // Validate data structure
          if (Array.isArray(parsed) && parsed.every((v: any) => v && typeof v === 'object' && v.id && v.link)) {
            setVideos(parsed)
          } else {
            console.error("Invalid video data structure in IndexedDB")
          }
        } catch (error) {
          console.error("Error parsing videos:", error)
        }
      }

      const savedChannels = await getItem("kidstube-channels")
      if (savedChannels) {
        try {
          const parsed = JSON.parse(savedChannels)
          // Validate data structure
          if (Array.isArray(parsed) && parsed.every((c: any) => c && typeof c === 'object' && c.id && c.channelUrl)) {
            setChannels(parsed)
          } else {
            console.error("Invalid channel data structure in IndexedDB")
          }
        } catch (error) {
          console.error("Error parsing channels:", error)
        }
      }

      const savedShuffledOrder = await getItem("kidstube-shuffled-order")
      const savedIsShuffled = await getItem("kidstube-is-shuffled")

    if (savedShuffledOrder && savedIsShuffled === "true") {
        try {
      setShuffledOrder(JSON.parse(savedShuffledOrder))
      setIsShuffled(true)
        } catch (error) {
          console.error("Error parsing shuffled order:", error)
        }
      }
    }

    loadData()
  }, [])

  const saveVideos = async (newVideos: Video[]) => {
    const previousVideos = videos
    setVideos(newVideos)
    // Save to IndexedDB and await completion to ensure persistence
    try {
      const { setItem } = await import("@/lib/idb")
      await setItem("kidstube-videos", JSON.stringify(newVideos))
    } catch (error: any) {
      // Rollback state on error
      setVideos(previousVideos)
      if (error?.name === 'QuotaExceededError') {
        throw new Error("Storage limit reached. Please delete some videos.")
      }
      throw error
    }
  }

  const saveChannels = async (newChannels: Channel[]) => {
    const previousChannels = channels
    setChannels(newChannels)
    // Save to IndexedDB and await completion to ensure persistence
    try {
      const { setItem } = await import("@/lib/idb")
      await setItem("kidstube-channels", JSON.stringify(newChannels))
    } catch (error: any) {
      // Rollback state on error
      setChannels(previousChannels)
      if (error?.name === 'QuotaExceededError') {
        throw new Error("Storage limit reached. Please delete some channels.")
      }
      throw error
    }
  }

  const addVideo = async (videoData: Omit<Video, "id" | "addedAt">, onSuccess?: (count: number) => void) => {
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
          link: urlToProcess, // Store normalized link, not original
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
          id: generateUniqueId(),
          addedAt: new Date().toISOString(),
        }

        newVideos = [newVideo]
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
          newVideos = playlistData.videos.map((video: any) => ({
            ...video,
            link: video.link || urlToProcess, // Ensure link is normalized
            contentType: "playlist",
            isShorts: false,
            id: generateUniqueId(),
            addedAt: new Date().toISOString(),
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

        const newVideo: Video = {
          ...videoData,
          link: urlToProcess, // Store normalized link, not original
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
          id: generateUniqueId(),
          addedAt: new Date().toISOString(),
        }

        newVideos = [newVideo]
      }

      if (newVideos.length === 0) {
        throw new Error("No content was processed. Please check your input.")
      }

      // CRITICAL FIX: Read latest state from IndexedDB to avoid race conditions
      // This ensures we always have the most up-to-date videos, even during concurrent adds
      const { getItem, setItem } = await import("@/lib/idb")
      let currentVideosData: string | null = null
      let currentVideos: Video[] = []
      
      try {
        currentVideosData = await getItem("kidstube-videos")
        currentVideos = currentVideosData ? JSON.parse(currentVideosData) : videos
      } catch (error) {
        console.error("[addVideo] Error reading from IndexedDB, using state:", error)
        currentVideos = videos
      }
      
      // Store previous state for rollback
      const previousVideos = currentVideos
      
      // Calculate updated videos with the latest state from IndexedDB
      const updatedVideos = [...currentVideos, ...newVideos]
      
      // Update React state optimistically
      setVideos(updatedVideos)
      
      // Save to IndexedDB and await completion to ensure persistence
      try {
        await setItem("kidstube-videos", JSON.stringify(updatedVideos))
        console.log(`[addVideo] Successfully saved ${newVideos.length} video(s). Total videos: ${updatedVideos.length}`)
      } catch (error: any) {
        console.error("[addVideo] Error saving to IndexedDB:", error)
        // Rollback state on error
        setVideos(previousVideos)
        if (error?.name === 'QuotaExceededError') {
          throw new Error("Storage limit reached. Please delete some videos.")
        }
        throw error
      }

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

  const editVideo = async (id: string, videoData: Omit<Video, "id" | "addedAt">) => {
    const updatedVideos = videos.map((video) => (video.id === id ? { ...video, ...videoData } : video))
    await saveVideos(updatedVideos)
  }

  const deleteVideo = async (id: string) => {
    const updatedVideos = videos.filter((video) => video.id !== id)
    await saveVideos(updatedVideos)
  }

  const addChannel = async (channelData: Omit<Channel, "id" | "addedAt">) => {
    console.log("🚀 Adding channel:", channelData.name)

    try {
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
        id: generateUniqueId(),
        addedAt: new Date().toISOString(),
      }

      console.log("✅ Channel added:", newChannel)
      await saveChannels([...channels, newChannel])
    } catch (error) {
      console.error("❌ Error adding channel:", error)
      const newChannel: Channel = {
        ...channelData,
        id: generateUniqueId(),
        addedAt: new Date().toISOString(),
      }
      console.log("🔄 Using fallback data for channel:", newChannel)
      await saveChannels([...channels, newChannel])
    }
  }

  const editChannel = async (id: string, channelData: Omit<Channel, "id" | "addedAt">) => {
    const updatedChannels = channels.map((channel) => (channel.id === id ? { ...channel, ...channelData } : channel))
    await saveChannels(updatedChannels)
  }

  const deleteChannel = async (id: string) => {
    const updatedChannels = channels.filter((channel) => channel.id !== id)
    await saveChannels(updatedChannels)
  }

  const getVideosByFilter = (filter: string): Video[] => {
    switch (filter) {
      case "today":
        const today = new Date()
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate())
        return videos.filter((video) => new Date(video.addedAt) >= startOfDay)
      case "continue":
        return videos
      case "unwatched":
        return videos
      default:
        return videos
    }
  }

  const getShorts = (): Video[] => {
    return videos.filter((video) => video.contentType === "shorts" || video.isShorts)
  }

  const getSubscriptions = (): Video[] => {
    return videos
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
    return videos.filter(
      (video) =>
        video.contentType === "video" &&
        channels.some(
          (channel) => channel.channelUrl.includes(video.channel) || video.channel.includes(channel.channelUrl),
        ),
    )
  }

  const getShortsFromChannels = (): Video[] => {
    return videos.filter(
      (video) =>
        (video.contentType === "shorts" || video.isShorts) &&
        channels.some(
          (channel) => channel.channelUrl.includes(video.channel) || video.channel.includes(channel.channelUrl),
        ),
    )
  }

  const getHomePageContent = (): Video[] => {
    const regularVideos = getVideosOnly()
    const playlists = getPlaylistsOnly()
    const channelVideos = getVideosFromChannels()

    const allContent = [...regularVideos, ...playlists, ...channelVideos]

    if (isShuffled) {
      const shuffledHomeContent = videos.filter((video) => {
        if (video.contentType === "video") {
          return channels.some(
            (channel) => channel.channelUrl.includes(video.channel) || video.channel.includes(channel.channelUrl),
          )
        }
        return video.contentType === "playlist"
      })

      return shuffledHomeContent
    }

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

    if (isShuffled) {
      const shuffledShorts = videos.filter((video) => video.contentType === "shorts" || video.isShorts)
      return shuffledShorts
    }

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

  const shuffleArray = (array: any[]): any[] => {
    const shuffled = [...array]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  }

  const getContentCounts = () => {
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
  }

  const shuffleAllContent = async () => {
    const shuffledVideos = [...videos]

    for (let i = shuffledVideos.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[shuffledVideos[i], shuffledVideos[j]] = [shuffledVideos[j], shuffledVideos[i]]
    }

    const newShuffledOrder = shuffledVideos.map((video) => video.id)

    setVideos(shuffledVideos)
    setIsShuffled(true)
    setShuffledOrder(newShuffledOrder)

    // Save to IndexedDB and await completion to ensure persistence
    const { setItem } = await import("@/lib/idb")
    await Promise.all([
      setItem("kidstube-videos", JSON.stringify(shuffledVideos)),
      setItem("kidstube-shuffled-order", JSON.stringify(newShuffledOrder)),
      setItem("kidstube-is-shuffled", "true")
    ])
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

export { useVideos as useVideo }
