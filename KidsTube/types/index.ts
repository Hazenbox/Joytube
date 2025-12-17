// Core type definitions for KidsTube PWA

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

export interface YouTubeVideoData {
  title: string
  description: string
  thumbnail: string
  channel: string
  duration: string
  views: string
  publishedAt: string
  channelAvatar: string
}

export interface YouTubePlaylistData {
  title: string
  videoCount: number
  videos: YouTubeVideoData[]
}

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed"
    platform: string
  }>
  prompt(): Promise<void>
}

export interface ContentCounts {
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

export type ContentFilter = "today" | "continue" | "unwatched" | "all"

export type TabType = "home" | "shorts" | "add" | "library"
