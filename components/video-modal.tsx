"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Video } from "@/contexts/VideoContext"
import { isVideoUrl, isPlaylistUrl } from "@/utils/youtube-api"
import Image from "next/image"

interface VideoModalProps {
  video?: Video | null
  onSave: (video: Omit<Video, "id" | "addedAt">) => void
  onClose: () => void
}

export default function VideoModal({ video, onSave, onClose }: VideoModalProps) {
  const [link, setLink] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [contentType, setContentType] = useState<'video' | 'playlist' | 'channel' | 'shorts'>('video')
  const [bulkVideos, setBulkVideos] = useState<string[]>([''])

  useEffect(() => {
    if (video) {
      setLink(video.link)
    }
  }, [video])

  const handleSubmit = async () => {
    setIsLoading(true)
    setError("")
    
    try {
      if (contentType === 'video') {
        // Handle single video and bulk videos
        const validLinks = [link, ...bulkVideos].filter(link => link.trim())
        
        if (validLinks.length === 0) {
          setError("At least one YouTube link is required")
          return
        }
        
        // Validate all links
        for (const videoLink of validLinks) {
          if (!isVideoUrl(videoLink.trim())) {
            setError(`Invalid YouTube video URL: ${videoLink}`)
            return
          }
        }
        
        // Save all valid links
        for (const videoLink of validLinks) {
          await onSave({
            title: "",
            description: "",
            link: videoLink.trim(),
            thumbnail: "",
            channel: "",
            views: "",
            timestamp: "",
            duration: "",
            contentType: "video",
            isShorts: false,
            channelAvatar: "",
          })
        }
      } else if (contentType === 'playlist') {
        // Handle playlist
        if (!link.trim()) {
          setError("YouTube playlist link is required")
          return
        }
        if (!isPlaylistUrl(link.trim())) {
          setError("Please enter a valid YouTube playlist URL")
          return
        }
        
        await onSave({
          title: "",
          description: "",
          link: link.trim(),
          thumbnail: "",
          channel: "",
          views: "",
          timestamp: "",
          duration: "",
          contentType: "playlist",
          isShorts: false,
          channelAvatar: "",
        })
      } else if (contentType === 'channel') {
        // Handle channel
        if (!link.trim()) {
          setError("YouTube channel link is required")
          return
        }
        
        // For now, we'll save channels as videos with special handling
        // This will be enhanced when we implement proper channel management
        await onSave({
          title: "",
          description: "",
          link: link.trim(),
          thumbnail: "",
          channel: "",
          views: "",
          timestamp: "",
          duration: "",
          contentType: "channel",
          isShorts: false,
          channelAvatar: "",
        })
      } else if (contentType === 'shorts') {
        // Handle shorts (videos under 60 seconds)
        if (!link.trim()) {
          setError("YouTube video link is required")
          return
        }
        if (!isVideoUrl(link.trim())) {
          setError("Please enter a valid YouTube video URL")
          return
        }
        
        await onSave({
          title: "",
          description: "",
          link: link.trim(),
          thumbnail: "",
          channel: "",
          views: "",
          timestamp: "",
          duration: "",
          contentType: "shorts",
          isShorts: true,
          channelAvatar: "",
        })
      }
      
      onClose()
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "An error occurred while processing the request"
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-end z-50">
      <div className="bg-[#272727] rounded-t-xl w-full max-h-[80vh] overflow-y-auto">
        {/* Handle bar */}
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-12 h-1 bg-[#555] rounded-full"></div>
        </div>
        
        <div className="p-6">
          <h2 className="text-white text-xl font-medium mb-4">
            {video ? "Edit Video" : "Add Content"}
          </h2>

          {/* Content Type Selector - Pill Style Category Buttons */}
          <div className="mb-4">
            <label className="text-white text-sm font-medium mb-2 block">Content Type</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setContentType('video')}
                className={`flex items-center px-3 py-2 gap-1 rounded-full transition-all duration-200 ${
                  contentType === 'video' 
                    ? 'bg-white text-black w-[77px] h-8 justify-center' 
                    : 'bg-[#272727] text-white w-[67px] h-8'
                }`}
              >
                <span className="text-sm font-normal">Videos</span>
              </button>
              <button
                type="button"
                onClick={() => setContentType('playlist')}
                className={`flex items-center px-3 py-2 gap-1 rounded-full transition-all duration-200 ${
                  contentType === 'playlist' 
                    ? 'bg-white text-black w-[77px] h-8 justify-center' 
                    : 'bg-[#272727] text-white w-[67px] h-8'
                }`}
              >
                <span className="text-sm font-normal">Playlists</span>
              </button>
              <button
                type="button"
                onClick={() => setContentType('channel')}
                className={`flex items-center px-3 py-2 gap-1 rounded-full transition-all duration-200 ${
                  contentType === 'channel' 
                    ? 'bg-white text-black w-[77px] h-8 justify-center' 
                    : 'bg-[#272727] text-white w-[67px] h-8'
                }`}
              >
                <span className="text-sm font-normal">Channels</span>
              </button>
              <button
                type="button"
                onClick={() => setContentType('shorts')}
                className={`flex items-center px-3 py-2 gap-1 rounded-full transition-all duration-200 ${
                  contentType === 'shorts' 
                    ? 'bg-white text-black w-[77px] h-8 justify-center' 
                    : 'bg-[#272727] text-white w-[67px] h-8'
                }`}
              >
                <span className="text-sm font-normal">Shorts</span>
              </button>
            </div>
          </div>

          {contentType === 'video' ? (
            /* Videos Input */
            <div className="space-y-4">
              <div>
                <label className="text-white text-sm font-medium mb-2 block">YouTube Video Link *</label>
                <Input
                  placeholder="https://youtube.com/watch?v=..."
                  value={link}
                  onChange={(e) => {
                    setLink(e.target.value)
                    setError("")
                  }}
                  className="bg-[#0f0f0f] border-[#0f0f0f] text-white"
                />
              </div>
              
              {/* Bulk Videos Section */}
              <div>
                <label className="text-white text-sm font-medium mb-2 block">Bulk Videos (Optional)</label>
                <p className="text-[#d9d9d9] text-xs mb-2">Add multiple video links, one per line</p>
                {bulkVideos.map((bulkLink, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <Input
                      placeholder="https://youtube.com/watch?v=..."
                      value={bulkLink}
                      onChange={(e) => {
                        const newBulkVideos = [...bulkVideos]
                        newBulkVideos[index] = e.target.value
                        setBulkVideos(newBulkVideos)
                      }}
                      className="bg-[#0f0f0f] border-[#0f0f0f] text-white"
                    />
                    {bulkVideos.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const newBulkVideos = bulkVideos.filter((_, i) => i !== index)
                          setBulkVideos(newBulkVideos)
                        }}
                        className="p-2 text-[#d9d9d9] hover:text-white transition-colors"
                      >
                        <Image src="/icons/Close.svg" alt="Remove" width={20} height={20} className="object-contain" />
                      </button>
                    )}
                  </div>
                ))}
                <Button
                  type="button"
                  onClick={() => setBulkVideos([...bulkVideos, ''])}
                  className="w-full mt-2 bg-[#272727] hover:bg-[#3a3a3a] text-white"
                >
                  + Add Another Video
                </Button>
              </div>
            </div>
          ) : contentType === 'playlist' ? (
            /* Playlist Input */
            <div>
              <label className="text-white text-sm font-medium mb-2 block">YouTube Playlist Link *</label>
              <Input
                placeholder="https://youtube.com/playlist?list=..."
                value={link}
                onChange={(e) => {
                  setLink(e.target.value)
                  setError("")
                }}
                className="bg-[#0f0f0f] border-[#0f0f0f] text-white"
              />
            </div>
          ) : contentType === 'channel' ? (
            /* Channel Input */
            <div>
              <label className="text-white text-sm font-medium mb-2 block">YouTube Channel Link *</label>
              <Input
                placeholder="https://youtube.com/channel/... or https://youtube.com/c/..."
                value={link}
                onChange={(e) => {
                  setLink(e.target.value)
                  setError("")
                }}
                className="bg-[#0f0f0f] border-[#0f0f0f] text-white"
              />
              <p className="text-[#d9d9d9] text-xs mt-1">
                Enter a YouTube channel URL to add all videos from that channel
              </p>
            </div>
          ) : (
            /* Shorts Input */
            <div>
              <label className="text-white text-sm font-medium mb-2 block">YouTube Shorts Link *</label>
              <Input
                placeholder="https://youtube.com/watch?v=... or https://youtube.com/shorts/..."
                value={link}
                onChange={(e) => {
                  setLink(e.target.value)
                  setError("")
                }}
                className="bg-[#0f0f0f] border-[#0f0f0f] text-white"
              />
              <p className="text-[#d9d9d9] text-xs mt-1">
                Enter a YouTube video URL (shorts are videos under 60 seconds)
              </p>
            </div>
          )}

          {error && <p className="text-[#BB2619] text-sm mt-4">{error}</p>}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 p-6 border-t border-[#272727]">
          <Button
            onClick={onClose}
            className="flex-1 bg-transparent border-[#d9d9d9] text-[#d9d9d9] hover:bg-[#d9d9d9] hover:text-black"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isLoading || !link.trim()}
            className="flex-1 bg-[#BB2619] hover:bg-[#a0221a] text-white disabled:opacity-50"
          >
            {isLoading ? "Processing..." : (video ? "Update" : "Add")} Content
          </Button>
        </div>
      </div>
    </div>
  )
}
