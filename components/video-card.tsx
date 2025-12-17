"use client"

import { useRouter } from "next/navigation"
import type { Video } from "@/contexts/VideoContext"
import { formatDuration } from "@/utils/youtube-api"

interface VideoCardProps {
  video: Video
}

export function VideoCard({ video }: VideoCardProps) {
  const router = useRouter()

  const handleVideoClick = () => {
    router.push(`/video/${video.id}`)
  }

  const getChannelInitial = (channelName: string) => {
    return channelName.charAt(0).toUpperCase()
  }

  return (
    <div
      className="bg-[#1a1a1a] rounded-lg overflow-hidden cursor-pointer hover:bg-[#272727] transition-colors duration-200"
      onClick={handleVideoClick}
    >
      {/* Thumbnail */}
      <div className="relative aspect-video bg-[#0f0f0f]">
        {video.thumbnail ? (
          <img
            src={video.thumbnail || "/placeholder.svg"}
            alt={video.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              const target = e.target as HTMLImageElement
              target.style.display = "none"
              target.nextElementSibling?.classList.remove("hidden")
            }}
          />
        ) : null}
        <div className={`absolute inset-0 flex items-center justify-center ${video.thumbnail ? "hidden" : ""}`}>
          <div className="w-16 h-16 bg-[#272727] rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-[#d9d9d9]" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>

        {/* Duration Badge */}
        {video.duration && video.duration !== "Unknown duration" && (
          <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
            {formatDuration(video.duration)}
          </div>
        )}
      </div>

      {/* Video Info */}
      <div className="p-3">
        <div className="flex gap-3">
          {/* Channel Avatar */}
          <div className="flex-shrink-0">
            {video.channelAvatar ? (
              <img
                src={video.channelAvatar || "/placeholder.svg"}
                alt={video.channel}
                className="w-7 h-7 rounded-full"
                onError={(e) => {
                  const target = e.target as HTMLImageElement
                  target.style.display = "none"
                  target.nextElementSibling?.classList.remove("hidden")
                }}
              />
            ) : null}
            <div
              className={`w-7 h-7 bg-[#272727] rounded-full flex items-center justify-center text-sm font-medium text-white ${video.channelAvatar ? "hidden" : ""}`}
            >
              {getChannelInitial(video.channel)}
            </div>
          </div>

          {/* Video Details */}
          <div className="flex-1 min-w-0">
            <h3 className="text-white text-sm font-medium line-clamp-2 mb-1">{video.title}</h3>
            <p className="text-[#666666] text-xs">{video.channel}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default VideoCard
