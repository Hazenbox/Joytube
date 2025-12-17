"use client"

import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useVideos } from "@/contexts/VideoContext"
import type { Video } from "@/contexts/VideoContext"

export default function VideoPlayerPage() {
  const params = useParams()
  const router = useRouter()
  const { videos } = useVideos()
  const [video, setVideo] = useState<Video | null>(null)
  const [relatedVideos, setRelatedVideos] = useState<Video[]>([])

  // Extract id from params immediately to avoid enumeration error in Next.js 15
  const routeId = typeof params.id === 'string' ? params.id : Array.isArray(params.id) ? params.id[0] : null

  useEffect(() => {
    if (routeId && videos.length > 0) {
      const foundVideo = videos.find((v) => v.id === routeId)
      if (foundVideo) {
        setVideo(foundVideo)
        // Get related videos (all videos except current one)
        const related = videos.filter((v) => v.id !== routeId)
        setRelatedVideos(related)
      } else {
        // If video not found, redirect to home
        router.push("/")
      }
    }
  }, [routeId, videos, router])

  if (!video) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    )
  }

  // Extract video ID from YouTube URL
  const getVideoId = (url: string) => {
    try {
      const urlObj = new URL(url)
      if (urlObj.searchParams.has("v")) {
        return urlObj.searchParams.get("v")
      }
      // Handle youtu.be URLs
      if (urlObj.hostname === "youtu.be") {
        return urlObj.pathname.slice(1)
      }
      return null
    } catch (error) {
      console.error("Error parsing URL:", error)
      return null
    }
  }

  const videoId = getVideoId(video.link)

  if (!videoId) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white">Invalid video URL</div>
      </div>
    )
  }

  const handleVideoClick = (videoId: string) => {
    router.push(`/video/${videoId}`)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky Top Bar with Back Button */}
      <div className="sticky top-0 z-50 flex items-center px-4 py-3 bg-background/90 backdrop-blur-sm">
        <button
          onClick={() => router.back()}
          className="w-8 h-8 rounded-full hover:bg-accent transition-colors flex items-center justify-center"
        >
          <img src="/icons/Back.svg" alt="Back" className="w-5 h-5" />
        </button>
        <div className="ml-3 flex-1">
          <h1 className="text-foreground text-sm font-medium line-clamp-1">{video.title}</h1>
        </div>
      </div>

      {/* Sticky Video Player Section */}
      <div className="sticky top-14 z-40 w-full aspect-video bg-background">
        {/* YouTube Embed with Native Controls */}
        <iframe
          src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&controls=1&showinfo=1&iv_load_policy=3&fs=1`}
          className="w-full h-full"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        ></iframe>
      </div>

      {/* Video Details Section */}
      <div className="px-4 py-4 border-b border-border">
        <div className="flex items-start gap-3">
          {/* Real Channel Avatar */}
          <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0">
            {video.channelAvatar ? (
              <img
                src={video.channelAvatar || "/placeholder.svg"}
                alt={video.channel}
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Fallback to placeholder if image fails to load
                  const target = e.target as HTMLImageElement
                  target.style.display = "none"
                  target.nextElementSibling?.classList.remove("hidden")
                }}
              />
            ) : null}
            <div
              className={`w-full h-full bg-muted flex items-center justify-center ${video.channelAvatar ? "hidden" : ""}`}
            >
              <div className="w-6 h-6 bg-muted-foreground/20 rounded"></div>
            </div>
          </div>

          <div className="flex-1">
            <h1 className="text-foreground text-sm font-medium mb-1">{video.title}</h1>
            <p className="text-muted-foreground text-xs">{video.channel}</p>
          </div>
        </div>
      </div>

      {/* Related Videos Section */}
      <div className="px-4 py-4">
        <h2 className="text-foreground text-lg font-medium mb-4">Related Videos</h2>
        <div className="grid grid-cols-1 gap-4">
          {relatedVideos.map((relatedVideo) => {
            const relatedVideoId = getVideoId(relatedVideo.link)
            if (!relatedVideoId) return null

            return (
              <div
                key={relatedVideo.id}
                className="bg-card rounded-lg overflow-hidden cursor-pointer hover:bg-accent transition-colors duration-200"
                onClick={() => handleVideoClick(relatedVideo.id)}
              >
                <div className="relative aspect-video bg-muted">
                  <img
                    alt={relatedVideo.title}
                    className="w-full h-full object-cover"
                    src={relatedVideo.thumbnail || "/placeholder.svg"}
                  />
                  {/* Duration Badge */}
                  <div className="absolute bottom-2 right-2 bg-background/80 text-foreground text-xs px-2 py-1 rounded">
                    {relatedVideo.duration}
                  </div>
                </div>

                <div className="p-3">
                  <div className="flex gap-3">
                    {/* Channel Avatar */}
                    <div className="flex-shrink-0">
                      {relatedVideo.channelAvatar ? (
                        <img
                          alt={relatedVideo.channel}
                          className="w-7 h-7 rounded-full"
                          src={relatedVideo.channelAvatar || "/placeholder.svg"}
                        />
                      ) : (
                        <div className="w-7 h-7 bg-muted rounded-full flex items-center justify-center text-sm font-medium text-foreground">
                          {relatedVideo.channel.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>

                    {/* Video Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-foreground text-sm font-medium line-clamp-2 mb-1">{relatedVideo.title}</h3>
                      <p className="text-muted-foreground text-xs">{relatedVideo.channel}</p>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
