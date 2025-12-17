"use client"

import type React from "react"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Edit, Trash2, Lock, Play } from "lucide-react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import VideoModal from "@/components/video-modal"
import ChannelModal from "@/components/channel-modal"
import PinUnlock from "@/components/pin-unlock"
import TabNavigation from "@/components/ui/tab-navigation"
import { useVideos, type Video, type Channel } from "@/contexts/VideoContext"

type LibraryTab = "videos" | "shorts"

export default function LibraryTab() {
  const router = useRouter()
  const context = useVideos()
  const [showModal, setShowModal] = useState(false)
  const [showChannelModal, setShowChannelModal] = useState(false)
  const [editingVideo, setEditingVideo] = useState<Video | null>(null)
  const [editingChannel, setEditingChannel] = useState<Channel | null>(null)
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [isInitialized, setIsInitialized] = useState(false)
  const [activeTab, setActiveTab] = useState<LibraryTab>("videos")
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

  // Initialize context variables
  const videos: Video[] = context.videos || []
  const channels: Channel[] = context.channels || []
  const addVideo = context.addVideo || (() => {})
  const editVideo = context.editVideo || (() => {})
  const deleteVideo = context.deleteVideo || (() => {})
  const addChannel = context.addChannel || (() => {})
  const editChannel = context.editChannel || (() => {})
  const deleteChannel = context.deleteChannel || (() => {})
  const getVideosOnly = context.getVideosOnly || (() => [])
  const getPlaylistsOnly = context.getPlaylistsOnly || (() => [])
  const getChannelsOnly = context.getChannelsOnly || (() => [])
  const getShortsOnly = context.getShortsOnly || (() => [])

  // Get filtered content
  const filteredVideos: Video[] = getVideosOnly()
  const filteredPlaylists: Video[] = getPlaylistsOnly()
  const filteredChannels: Channel[] = getChannelsOnly()
  const filteredShorts: Video[] = getShortsOnly()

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

  // Tab configuration
  const tabs: { id: LibraryTab; label: string }[] = [
    { id: "videos", label: "Videos" },
    { id: "shorts", label: "Shorts" },
  ]

  // Check if library is already unlocked on component mount
  useEffect(() => {
    const unlockStatus = localStorage.getItem("kidstube-library-unlocked")
    if (unlockStatus === "true") {
      setIsUnlocked(true)
    }
    setIsInitialized(true)
  }, [])

  // Handle unlock
  const handleUnlock = useCallback(() => {
    setIsUnlocked(true)
    localStorage.setItem("kidstube-library-unlocked", "true")
  }, [])

  const handleAddVideo = (videoData: Omit<Video, "id" | "addedAt">) => {
    addVideo(videoData)
  }

  const handleEditVideo = (videoData: Omit<Video, "id" | "addedAt">) => {
    if (!editingVideo) return
    editVideo(editingVideo.id, videoData)
    setEditingVideo(null)
  }

  const handleDeleteVideo = (id: string) => {
    deleteVideo(id)
  }

  const handleAddChannel = async (channelData: Omit<Channel, "id" | "addedAt">) => {
    await addChannel(channelData)
  }

  const handleEditChannel = async (channelData: Omit<Channel, "id" | "addedAt">) => {
    if (!editingChannel) return
    await editChannel(editingChannel.id, channelData)
    setEditingChannel(null)
  }

  const handleDeleteChannel = (id: string) => {
    deleteChannel(id)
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
  const confirmDelete = () => {
    if (!showDeleteConfirm) return

    try {
      const { id, type } = showDeleteConfirm

      // Store item data for potential undo
      let itemData: any = null

      if (type === "video" || type === "short") {
        const video = [...filteredVideos, ...filteredShorts].find((v) => v.id === id)
        if (video) {
          itemData = video
          deleteVideo(id)
        }
      } else if (type === "channel") {
        const channel = filteredChannels.find((c) => c.id === id)
        if (channel) {
          itemData = channel
          deleteChannel(id)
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

  return (
    <>
      <PinUnlock isVisible={!isUnlocked} onUnlock={handleUnlock} />

      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-white text-xl font-medium">Library</h1>
            <Button
              onClick={() => {
                setIsUnlocked(false)
                localStorage.removeItem("kidstube-library-unlocked")
              }}
              className="p-2 text-[#d9d9d9] hover:text-white transition-colors"
              title="Lock Library"
            >
              <Lock className="w-4 h-4" />
            </Button>
          </div>

          {/* Tab Navigation - Pill Style Category Buttons */}
          <TabNavigation tabs={tabs} activeTab={activeTab} onTabChange={(tabId: LibraryTab) => setActiveTab(tabId)} />
        </div>

        {/* Content Based on Active Tab */}
        {/* Videos Tab Content */}
        {activeTab === "videos" && (
          <div className="flex-1 overflow-y-auto">
            {filteredVideos.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center px-4">
                <div className="w-16 h-16 bg-[#272727] rounded-full flex items-center justify-center mb-4">
                  <Play className="w-8 h-8 text-[#d9d9d9]" />
                </div>
                <h3 className="text-white text-lg font-medium mb-2">No videos yet</h3>
                <p className="text-[#d9d9d9] text-sm mb-4">Add YouTube videos to your library</p>
                <Button
                  onClick={() => router.push("/add-content")}
                  className="bg-[#BB2619] hover:bg-[#a0221a] text-white"
                >
                  Add First Video
                </Button>
              </div>
            ) : (
              <div className="space-y-2 px-4 pb-4">
                {filteredVideos.map((video) => (
                  <div
                    key={video.id}
                    className="bg-[#1a1a1a] rounded-lg p-2.5 cursor-pointer hover:bg-[#272727] transition-colors duration-200"
                    onClick={() => router.push(`/video/${video.id}`)}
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
        )}

        {/* Shorts Tab */}
        {activeTab === "shorts" && (
          <div className="flex-1 overflow-y-auto">
            {filteredShorts.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center px-4">
                <div className="w-16 h-16 bg-[#272727] rounded-full flex items-center justify-center mb-4">
                  <Play className="w-8 h-8 text-[#d9d9d9]" />
                </div>
                <h3 className="text-white text-lg font-medium mb-2">No shorts yet</h3>
                <p className="text-[#d9d9d9] text-sm mb-4">Add YouTube shorts to your collection</p>
                <Button
                  onClick={() => router.push("/add-content")}
                  className="bg-[#BB2619] hover:bg-[#a0221a] text-white"
                >
                  Add First Short
                </Button>
              </div>
            ) : (
              <div className="space-y-3 px-4 pb-4">
                {filteredShorts.map((short) => (
                  <div key={short.id} className="bg-[#272727] rounded-lg p-2.5">
                    <div className="flex gap-3">
                      <div className="w-24 h-15 bg-[#0f0f0f] rounded flex-shrink-0 flex items-center justify-center relative overflow-hidden">
                        {short.thumbnail ? (
                          <img
                            src={short.thumbnail || "/placeholder.svg"}
                            alt={short.title}
                            className="w-full h-full object-cover rounded"
                          />
                        ) : (
                          <Play className="w-8 h-8 text-[#d9d9d9]" />
                        )}
                        {short.duration && short.duration !== "Unknown duration" && (
                          <div className="absolute bottom-1 right-1 bg-black bg-opacity-75 text-white text-xs px-1 py-0.5 rounded">
                            {formatDuration(short.duration)}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-white font-medium line-clamp-2 mb-1 text-sm">{short.title}</h3>
                        <p className="text-[#666666] text-xs">{short.channel}</p>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={(e) => handleDeleteClick(e, { id: short.id, title: short.title, type: "short" })}
                          className="p-2 text-[#d9d9d9] hover:text-[#ff0000] transition-colors"
                          title="Delete short"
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
        )}

        {/* Floating Add Button */}
        <Button
          onClick={() => router.push("/add-content")}
          className="fixed bottom-20 right-4 bg-[#BB2619] hover:bg-[#a0221a] text-white rounded-full w-14 h-14 p-0 shadow-lg z-10"
        >
          <Image src="/icons/Add.svg" alt="Add" width={28} height={28} className="object-contain" />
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
              <h3 className="text-white text-lg font-medium mb-4">Confirm Deletion</h3>
              <p className="text-[#d9d9d9] text-sm mb-6">
                Are you sure you want to delete <strong>"{showDeleteConfirm.title}"</strong>? This action cannot be
                undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="flex-1 px-4 py-2 bg-[#272727] hover:bg-[#3a3a3a] text-white text-sm font-medium rounded transition-colors border border-[#3a3a3a]"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 px-4 py-2 bg-[#BB2619] hover:bg-[#a0221a] text-white text-sm font-medium rounded transition-colors"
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
