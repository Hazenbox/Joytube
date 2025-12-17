"use client"

import type React from "react"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Edit, Trash2, Play } from "lucide-react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import VideoModal from "@/components/video-modal"
import ChannelModal from "@/components/channel-modal"
import PinUnlock from "@/components/pin-unlock"
import { useVideos, type Video, type Channel } from "@/contexts/VideoContext"
import { usePWAInstall } from "@/hooks/use-pwa-install"

export default function LibraryTab({ onUnlockStateChange }: { onUnlockStateChange?: (unlocked: boolean) => void }) {
  const router = useRouter()
  const context = useVideos()
  const { install, isInstallable, isIOS } = usePWAInstall()
  const [showModal, setShowModal] = useState(false)
  const [showChannelModal, setShowChannelModal] = useState(false)
  const [editingVideo, setEditingVideo] = useState<Video | null>(null)
  const [editingChannel, setEditingChannel] = useState<Channel | null>(null)
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [isInitialized, setIsInitialized] = useState(false)
  const [selectedPlaylist, setSelectedPlaylist] = useState<string | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<{
    id: string
    title: string
    type: "video" | "short" | "channel"
  } | null>(null)
  const [showDeleteToast, setShowDeleteToast] = useState(false)
  const [deleteToastMessage, setDeleteToastMessage] = useState("")
  const [lastDeletedItem, setLastDeletedItem] = useState<{
    id: string
    data: any
    type: "video" | "short" | "channel"
  } | null>(null)
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  // Initialize state variables from context
  let videos: Video[] = []
  let channels: Channel[] = []
  let addVideo: any = () => {}
  let editVideo: any = () => {}
  let deleteVideo: any = () => {}
  let addChannel: any = () => {}
  let editChannel: any = () => {}
  let deleteChannel: any = () => {}
  let getVideosOnly: any = () => []
  let getPlaylistsOnly: any = () => []
  let getChannelsOnly: any = () => []

  if (context) {
    videos = context.videos
    channels = context.channels
    addVideo = context.addVideo
    editVideo = context.editVideo
    deleteVideo = context.deleteVideo
    addChannel = context.addChannel
    editChannel = context.editChannel
    deleteChannel = context.deleteChannel
    getVideosOnly = context.getVideosOnly
    getPlaylistsOnly = context.getPlaylistsOnly
    getChannelsOnly = context.getChannelsOnly
  }

  // Get filtered content - library only shows videos (not shorts)
  const filteredVideos: Video[] = getVideosOnly()
  const filteredPlaylists: Video[] = getPlaylistsOnly()
  const filteredChannels: Channel[] = getChannelsOnly()

  // Duration formatting function
  const formatDuration = (duration: string): string => {
    if (!duration || duration === "Unknown duration") return ""

    try {
      // Handle ISO 8601 duration format (PT3M59S)
      if (duration.startsWith("PT")) {
        const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
        if (match) {
          const hours = Number.parseInt(match[1] || "0")
          const minutes = Number.parseInt(match[2] || "0")
          const seconds = Number.parseInt(match[3] || "0")

          if (hours > 0) {
            return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
          } else {
            return `${minutes}:${seconds.toString().padStart(2, "0")}`
          }
        }
      }

      // Handle MM:SS or HH:MM:SS format
      if (duration.includes(":")) {
        return duration
      }

      return duration
    } catch {
      return duration
    }
  }

  // Check if library is already unlocked on component mount
  useEffect(() => {
    // Just mark as initialized, don't check localStorage
    setIsInitialized(true)
    onUnlockStateChange?.(false)
  }, [])

  // Handle unlock
  const handleUnlock = useCallback(() => {
    setIsUnlocked(true)
    onUnlockStateChange?.(true)
    // Removed localStorage.setItem - unlock state is not persisted
  }, [onUnlockStateChange])

  const handleAddVideo = (videoData: Omit<Video, "id" | "addedAt">) => {
    addVideo(videoData)
  }

  const handleEditVideo = async (videoData: Omit<Video, "id" | "addedAt">) => {
    if (!editingVideo) return
    await editVideo(editingVideo.id, videoData)
    setEditingVideo(null)
  }

  const handleDeleteVideo = async (id: string) => {
    await deleteVideo(id)
  }

  const handleAddChannel = async (channelData: Omit<Channel, "id" | "addedAt">) => {
    await addChannel(channelData)
  }

  const handleEditChannel = async (channelData: Omit<Channel, "id" | "addedAt">) => {
    if (!editingChannel) return
    await editChannel(editingChannel.id, channelData)
    setEditingChannel(null)
  }

  const handleDeleteChannel = async (id: string) => {
    await deleteChannel(id)
  }

  // Group videos by playlist (if they have playlist info)
  const groupedByPlaylist = videos.reduce(
    (acc, video) => {
      // Extract playlist ID from video link if it exists
      const playlistMatch = video.link.match(/[?&]list=([^&]+)/)
      if (playlistMatch) {
        const playlistId = playlistMatch[1]
        if (!acc[playlistId]) {
          acc[playlistId] = {
            id: playlistId,
            title: `Playlist ${playlistId.slice(0, 8)}`,
            videos: [],
            isPrivate: false,
          }
        }
        acc[playlistId].videos.push(video)
      }
      return acc
    },
    {} as Record<string, { id: string; title: string; videos: Video[]; isPrivate: boolean }>,
  )

  const playlists = Object.values(groupedByPlaylist)

  // Don't render anything until initialized to prevent flash
  if (!isInitialized) {
    return null
  }

  // If a playlist is selected, show its videos
  if (selectedPlaylist) {
    const playlist = playlists.find((p) => p.id === selectedPlaylist)
    if (!playlist) {
      setSelectedPlaylist(null)
      return null
    }

    return (
      <div className="flex flex-col h-full">
        {/* Playlist Header */}
        <div className="px-4 py-4 border-b border-[#272727]">
          <div className="flex items-center gap-3 mb-4">
            <Button onClick={() => setSelectedPlaylist(null)} className="p-2 bg-[#555] hover:bg-[#666] text-white">
              <Play className="w-4 h-4 rotate-180" />
            </Button>
            <div className="flex-1">
              <h1 className="text-white text-xl font-medium">{playlist.title}</h1>
              <p className="text-[#d9d9d9] text-sm">{playlist.videos.length} videos</p>
            </div>
          </div>
        </div>

        {/* Playlist Videos */}
        <div className="flex-1 overflow-y-auto">
          <div className="space-y-3 p-4">
            {playlist.videos.map((video) => (
              <div key={video.id} className="bg-[#272727] rounded-lg p-4">
                <div className="flex gap-3">
                  <div className="w-24 h-16 bg-[#0f0f0f] rounded flex-shrink-0 flex items-center justify-center relative">
                    {video.thumbnail ? (
                      <img
                        src={video.thumbnail || "/placeholder.svg"}
                        alt={video.title}
                        className="w-full h-full object-cover rounded"
                      />
                    ) : (
                      <Image
                        src="/icons/youtube-logo.png"
                        alt="Video"
                        width={24}
                        height={18}
                        className="object-contain"
                      />
                    )}
                    {video.duration && (
                      <div className="absolute bottom-1 right-1 bg-black bg-opacity-75 text-white text-xs px-1 py-0.5 rounded">
                        {video.duration}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-medium line-clamp-2 mb-1">{video.title}</h3>
                    <p className="text-[#d9d9d9] text-sm line-clamp-2 mb-2">{video.description}</p>
                    <p className="text-[#d9d9d9] text-xs truncate">{video.link}</p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => {
                        setEditingVideo(video)
                        setShowModal(true)
                      }}
                      className="p-2 text-[#d9d9d9] hover:text-white"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteVideo(video.id)}
                      className="p-2 text-[#d9d9d9] hover:text-[#ff0000]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // Handle delete confirmation
  const handleDeleteClick = (
    e: React.MouseEvent,
    item: { id: string; title: string; type: "video" | "short" | "channel" },
  ) => {
    e.stopPropagation()
    setShowDeleteConfirm(item)
  }

  // Confirm delete and remove item
  const confirmDelete = async () => {
    if (!showDeleteConfirm) return

    try {
      const { id, type } = showDeleteConfirm

      // Store item data for potential undo
      let itemData: any = null

      if (type === "video" || type === "short") {
        const video = filteredVideos.find((v) => v.id === id)
        if (video) {
          itemData = video
          await deleteVideo(id)
        }
      } else if (type === "channel") {
        const channel = filteredChannels.find((c) => c.id === id)
        if (channel) {
          itemData = channel
          await deleteChannel(id)
        }
      }

      if (itemData) {
        // Store for undo
        setLastDeletedItem({ id, data: itemData, type })

        // Show success toast
        setDeleteToastMessage(
          `${type === "channel" ? "Channel" : type === "short" ? "Short" : "Video"} deleted successfully`,
        )
        setShowDeleteToast(true)

        // Hide confirmation dialog
        setShowDeleteConfirm(null)

        // Auto-hide toast after 3 seconds
        setTimeout(() => {
          setShowDeleteToast(false)
          setLastDeletedItem(null)
        }, 3000)
      }
    } catch (error) {
      console.error("Error deleting item:", error)
      setDeleteToastMessage("Error deleting item")
      setShowDeleteToast(true)
      setTimeout(() => setShowDeleteToast(false), 3000)
    }
  }

  // Handle undo action - restore deleted item
  const handleDeleteUndo = async () => {
    if (lastDeletedItem) {
      try {
        const { data, type } = lastDeletedItem

        if (type === "video" || type === "short") {
          // Restore video/short
          await addVideo({
            title: data.title,
            description: data.description,
            link: data.link,
            thumbnail: data.thumbnail,
            channel: data.channel,
            views: data.views,
            timestamp: data.timestamp,
            duration: data.duration,
            channelAvatar: data.channelAvatar,
            contentType: data.contentType,
            isShorts: data.isShorts,
          })

          // Trigger a refresh to update the library page content
          setRefreshTrigger((prev) => prev + 1)
        } else if (type === "channel") {
          // Restore channel
          await addChannel({
            name: data.name,
            avatar: data.avatar,
            subscriberCount: data.subscriberCount,
            videoCount: data.videoCount,
            description: data.description,
            channelUrl: data.channelUrl,
          })

          // Trigger a refresh to update the library page content
          setRefreshTrigger((prev) => prev + 1)
        }

        // Show success message
        setDeleteToastMessage(
          `${type === "channel" ? "Channel" : type === "short" ? "Short" : "Video"} restored successfully`,
        )
        setShowDeleteToast(true)
        setTimeout(() => setShowDeleteToast(false), 2000)
      } catch (error) {
        console.error("Error restoring item:", error)
        setDeleteToastMessage("Error restoring item")
        setShowDeleteToast(true)
        setTimeout(() => setShowDeleteToast(false), 2000)
      }
    }

    setShowDeleteToast(false)
    setLastDeletedItem(null)
  }

  // Install app handler
  const handleInstallApp = async () => {
    console.log("[v0] Install button clicked, isIOS:", isIOS, "isInstallable:", isInstallable)
    if (isIOS) {
      // Show iOS instructions
      alert("To install JoyTube:\n1. Tap the Share button (⎙)\n2. Select 'Add to Home Screen'\n3. Tap 'Add'")
    } else {
      await install()
    }
  }

  return (
    <>
      <PinUnlock isVisible={!isUnlocked} onUnlock={handleUnlock} />

      <div className="flex flex-col h-full">
        {/* Library Header */}
        <div className="px-4 py-3">
          <div className="flex items-center gap-2">
            <h1 className="text-white text-lg font-medium">Library</h1>
            {filteredVideos.length > 0 && (
              <span className="text-[#666] text-sm">({filteredVideos.length})</span>
            )}
          </div>
        </div>

        {/* Videos Content */}
        <div className="flex-1 overflow-y-auto">
          {filteredVideos.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-4">
              <div className="w-16 h-16 bg-card rounded-full flex items-center justify-center mb-0">
                <div className="w-8 h-8 bg-destructive rounded-full flex items-center justify-center">
                  <div className="w-0 h-0 border-l-[6px] border-l-foreground border-t-[4px] border-t-transparent border-b-[4px] border-b-transparent ml-0.5"></div>
                </div>
              </div>
              <h3 className="text-foreground font-medium mb-1.5 text-base">No videos yet</h3>
              <p className="text-muted-foreground mb-3 text-xs">Add YouTube videos to your library</p>
            </div>
          ) : (
            <div className="space-y-2 px-4 pb-4 pt-4">
              {filteredVideos.map((video) => (
                <div
                  key={video.id}
                  className="bg-[#1a1a1a] rounded-lg p-2.5 hover:bg-[#272727] transition-colors duration-200 px-2 py-2"
                >
                  <div className="flex gap-4">
                    <div className="relative w-24 h-15 bg-[#0f0f0f] rounded-lg overflow-hidden flex-shrink-0">
                      {video.thumbnail ? (
                        <img
                          src={video.thumbnail || "/placeholder.svg"}
                          alt={video.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-[#272727] flex items-center justify-center">
                          <svg className="w-8 h-8 text-[#d9d9d9]" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </div>
                      )}
                      {video.duration && video.duration !== "Unknown duration" && (
                        <div className="absolute bottom-1 right-1 bg-black/80 text-white text-xs px-1 py-0.5 rounded">
                          {formatDuration(video.duration)}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-medium mb-1 line-clamp-2 text-sm">{video.title}</h3>
                      <p className="text-[#666666] text-xs">{video.channel}</p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={(e) => handleDeleteClick(e, { id: video.id, title: video.title, type: "video" })}
                        className="p-2 text-[#d9d9d9] hover:text-[#ff0000] transition-colors"
                        title="Delete video"
                      >
                        <img src="/icons/delete.svg" alt="Delete" className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Floating Add Button */}
        <Button
          onClick={() => router.push("/add-content?type=video")}
          className="fixed bottom-20 right-4 bg-primary hover:bg-primary/90 text-white rounded-full w-14 h-14 p-0 shadow-lg z-10 transition-colors flex items-center justify-center"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 21C11.7167 21 11.4792 20.9042 11.2875 20.7125C11.0958 20.5208 11 20.2833 11 20V13H4C3.71667 13 3.47917 12.9042 3.2875 12.7125C3.09583 12.5208 3 12.2833 3 12C3 11.7167 3.09583 11.4792 3.2875 11.2875C3.47917 11.0958 3.71667 11 4 11H11V4C11 3.71667 11.0958 3.47917 11.2875 3.2875C11.4792 3.09583 11.7167 3 12 3C12.2833 3 12.5208 3.09583 12.7125 3.2875C12.9042 3.47917 13 3.71667 13 4V11H20C20.2833 11 20.5208 11.0958 20.7125 11.2875C20.9042 11.4792 21 11.7167 21 12C21 12.2833 20.9042 12.5208 20.7125 12.7125C20.5208 12.9042 20.2833 13 20 13H13V20C13 20.2833 12.9042 20.5208 12.7125 20.7125C12.5208 20.9042 12.2833 21 12 21Z" fill="currentColor"/>
          </svg>
        </Button>

        {/* Video Modal */}
        {showModal && (
          <VideoModal
            video={editingVideo}
            onSave={editingVideo ? handleEditVideo : handleAddVideo}
            onClose={() => {
              setShowModal(false)
              setEditingVideo(null)
            }}
          />
        )}

        {/* Channel Modal */}
        {showChannelModal && (
          <ChannelModal
            channel={editingChannel || undefined}
            onSave={editingChannel ? handleEditChannel : handleAddChannel}
            onClose={() => {
              setShowChannelModal(false)
              setEditingChannel(null)
            }}
          />
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-[#1a1a1a] rounded-lg p-6 max-w-md mx-4">
              <h3 className="text-white font-medium mb-4 text-base">Confirm Deletion</h3>
              <p className="text-[#d9d9d9] text-sm mb-6">
                Are you sure you want to delete <strong className="text-sm">"{showDeleteConfirm.title}"</strong>? This
                action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="flex-1 px-4 py-2 bg-[#272727] hover:bg-[#3a3a3a] text-white text-sm font-medium rounded transition-colors border border-[#3a3a3a] rounded-md border-none"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 px-4 py-2 bg-[#BB2619] hover:bg-[#a0221a] text-white text-sm font-medium rounded transition-colors rounded-md"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Toast Message */}
        {showDeleteToast && (
          <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-[#1a1a1a] border border-[#3a3a3a] rounded-lg p-4 shadow-lg z-50 max-w-sm">
            <div className="flex items-center justify-between">
              <span className="text-white text-sm">{deleteToastMessage}</span>
              {lastDeletedItem && (
                <button
                  onClick={handleDeleteUndo}
                  className="ml-3 px-3 py-1 bg-[#BB2619] hover:bg-[#a0221a] text-white text-xs font-medium rounded transition-colors"
                >
                  Undo
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
