"use client"

import { useRouter } from "next/navigation"
import type { Video } from "@/contexts/VideoContext"
import { memo } from "react"

interface VideoCardProps {
  video: Video
}

function VideoCard({ video }: VideoCardProps) {
  const router = useRouter()

  const handleVideoClick = () => {
    router.push(`/video/${video.id}`)
  }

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

  const getChannelInitial = (channelName: string) => {
    return channelName.charAt(0).toUpperCase()
  }

  return (
    <div
      className="bg-card rounded-lg overflow-hidden cursor-pointer hover:bg-secondary transition-colors duration-200"
      onClick={handleVideoClick}
    >
      {/* Thumbnail */}
      <div className="relative aspect-video bg-background">
        {video.thumbnail ? (
          <img
            src={video.thumbnail || "/placeholder.svg"}
            alt={video.title}
            className="w-full h-full object-cover"
            loading="lazy"
            decoding="async"
            onError={(e) => {
              const target = e.target as HTMLImageElement
              target.style.display = "none"
              target.nextElementSibling?.classList.remove("hidden")
            }}
          />
        ) : null}
        <div className={`absolute inset-0 flex items-center justify-center ${video.thumbnail ? "hidden" : ""}`}>
          <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-muted-foreground" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>

        {/* Duration Badge */}
        {video.duration && video.duration !== "Unknown duration" && (
          <div className="absolute bottom-2 right-2 bg-background/80 text-foreground text-xs px-2 py-1 rounded">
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
                loading="lazy"
                decoding="async"
                onError={(e) => {
                  const target = e.target as HTMLImageElement
                  target.style.display = "none"
                  target.nextElementSibling?.classList.remove("hidden")
                }}
              />
            ) : null}
            <div
              className={`w-7 h-7 bg-secondary rounded-full flex items-center justify-center text-sm font-medium text-foreground ${video.channelAvatar ? "hidden" : ""}`}
            >
              {getChannelInitial(video.channel)}
            </div>
          </div>

          {/* Video Details */}
          <div className="flex-1 min-w-0">
            <h3 className="text-foreground text-sm font-medium line-clamp-2 mb-1">{video.title}</h3>
            <p className="text-muted-foreground text-xs">{video.channel}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default memo(VideoCard, (prevProps, nextProps) => {
  return (
    prevProps.video.id === nextProps.video.id &&
    prevProps.video.title === nextProps.video.title &&
    prevProps.video.thumbnail === nextProps.video.thumbnail
  )
})
