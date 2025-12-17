"use client"

import { Share2 } from "lucide-react"
import Image from "next/image"
import type { Video, Channel } from "@/contexts/VideoContext"

interface LibraryShareExportProps {
  videos: Video[]
  channels: Channel[]
  onClose: () => void
}

export default function LibraryShareExport({ videos, channels, onClose }: LibraryShareExportProps) {
  const exportData = {
    version: "1.0",
    exportedAt: new Date().toISOString(),
    videos: videos.map((v) => ({
      id: v.id,
      title: v.title,
      description: v.description,
      link: v.link,
      thumbnail: v.thumbnail,
      channel: v.channel,
      views: v.views,
      timestamp: v.timestamp,
      duration: v.duration,
      channelAvatar: v.channelAvatar,
      contentType: v.contentType,
      isShorts: v.isShorts,
      addedAt: v.addedAt,
    })),
    channels: channels.map((c) => ({
      id: c.id,
      name: c.name,
      avatar: c.avatar,
      subscriberCount: c.subscriberCount,
      videoCount: c.videoCount,
      description: c.description,
      channelUrl: c.channelUrl,
      addedAt: c.addedAt,
    })),
  }

  const exportJSON = JSON.stringify(exportData, null, 2)

  const handleShare = async () => {
    try {
      // Create a blob for the file
      const blob = new Blob([exportJSON], { type: "application/json" })
      const file = new File([blob], `joytube-library-${new Date().toISOString().split("T")[0]}.json`, {
        type: "application/json",
      })

      // Check if Web Share API is supported
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: "JoyTube Library",
          text: "Check out my JoyTube library!",
          files: [file],
        })
        onClose()
      } else {
        // Fallback: download the file
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = file.name
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
        onClose()
      }
    } catch (error) {
      console.error("Share failed:", error)
      // If share is cancelled or fails, just close
      if ((error as Error).name !== "AbortError") {
        // Fallback: download the file
        const blob = new Blob([exportJSON], { type: "application/json" })
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `joytube-library-${new Date().toISOString().split("T")[0]}.json`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      }
      onClose()
    }
  }

  const videoCount = videos.filter((v) => !v.isShorts).length
  const shortsCount = videos.filter((v) => v.isShorts).length

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-end justify-center z-50">
      <div className="bg-[#1a1a1a] border-t border-[#3a3a3a] rounded-t-2xl w-full max-w-lg animate-in slide-in-from-bottom duration-300">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#272727]">
          <h2 className="text-white font-semibold text-base">Share Your Library</h2>
          <button onClick={onClose} className="text-[#999] hover:text-white transition-colors">
            <Image src="/icons/Close.svg" alt="Close" width={20} height={20} className="object-contain" />
          </button>
        </div>

        {/* Content */}
        <div className="px-4 py-4">
          <p className="text-[#d9d9d9] text-sm text-center mb-4">
            Share your collection with friends or save it as a backup
          </p>

          {/* Library summary */}
          <div className="bg-[#0f0f0f] border border-[#272727] rounded-lg p-3 mb-4">
            <p className="text-[#999] text-xs mb-2">What you're sharing:</p>
            <div className="space-y-1.5">
              {videoCount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-[#d9d9d9]">
                    {videoCount} {videoCount === 1 ? "Video" : "Videos"}
                  </span>
                </div>
              )}
              {shortsCount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-[#d9d9d9]">
                    {shortsCount} {shortsCount === 1 ? "Short" : "Shorts"}
                  </span>
                </div>
              )}
              {channels.length > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-[#d9d9d9]">
                    {channels.length} {channels.length === 1 ? "Channel" : "Channels"}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="px-4 py-3 border-t border-[#272727] pb-safe">
          <button
            onClick={handleShare}
            className="w-full flex items-center justify-center gap-2 bg-[#BB2619] hover:bg-[#a0221a] text-white py-2.5 rounded-full transition-colors text-sm font-medium"
          >
            <Share2 className="w-4 h-4" />
            <span>Share Library</span>
          </button>
        </div>
      </div>
    </div>
  )
}
