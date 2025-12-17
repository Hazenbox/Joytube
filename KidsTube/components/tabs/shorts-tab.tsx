"use client"

import type React from "react"

import { useState, useEffect, useCallback, useRef } from "react"
import { useVideos } from "@/contexts/VideoContext"
import { VideoGridSkeleton } from "@/components/ui/video-grid-skeleton"

export default function ShortsTab() {
  const { videos, getShortsOnly } = useVideos()

  const [shorts, setShorts] = useState<any[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isNavigating, setIsNavigating] = useState(false)

  const [touchStart, setTouchStart] = useState(0)
  const [touchEnd, setTouchEnd] = useState(0)

  const containerRef = useRef<HTMLDivElement>(null)
  const currentVideoRef = useRef<HTMLDivElement>(null)

  // Load shorts data
  useEffect(() => {
    if (videos.length > 0) {
      const allShorts = getShortsOnly()
      if (allShorts.length > 0) {
        setShorts(allShorts)
        setIsLoading(false)
      } else {
        setIsLoading(false)
      }
    } else {
      // Give it a moment to load
      const timer = setTimeout(() => setIsLoading(false), 1000)
      return () => clearTimeout(timer)
    }
  }, [videos, getShortsOnly])

  const getVideoId = useCallback((url: string): string | null => {
    try {
      const urlObj = new URL(url)

      if (urlObj.hostname === "youtube.com" && urlObj.pathname.startsWith("/shorts/")) {
        return urlObj.pathname.split("/shorts/")[1]?.split("?")[0] || null
      }

      if (urlObj.searchParams.has("v")) {
        return urlObj.searchParams.get("v")
      }

      if (urlObj.hostname === "youtu.be") {
        return urlObj.pathname.slice(1).split("?")[0] || null
      }

      return null
    } catch (error) {
      return null
    }
  }, [])

  const goToNext = useCallback(() => {
    if (currentIndex < shorts.length - 1 && !isNavigating) {
      setIsNavigating(true)
      setCurrentIndex((prev) => prev + 1)
      setTimeout(() => setIsNavigating(false), 300)
    }
  }, [currentIndex, shorts.length, isNavigating])

  const goToPrevious = useCallback(() => {
    if (currentIndex > 0 && !isNavigating) {
      setIsNavigating(true)
      setCurrentIndex((prev) => prev - 1)
      setTimeout(() => setIsNavigating(false), 300)
    }
  }, [currentIndex, isNavigating])

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    setTouchStart(e.touches[0].clientY)
  }, [])

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    setTouchEnd(e.touches[0].clientY)
  }, [])

  const handleTouchEnd = useCallback(() => {
    if (!touchStart || !touchEnd || isNavigating) return

    const distance = touchStart - touchEnd
    const minSwipeDistance = 50

    if (Math.abs(distance) > minSwipeDistance) {
      if (distance > 0) {
        goToNext()
      } else {
        goToPrevious()
      }
    }

    setTouchStart(0)
    setTouchEnd(0)
  }, [touchStart, touchEnd, isNavigating, goToNext, goToPrevious])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault()
        goToPrevious()
      } else if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault()
        goToNext()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [goToNext, goToPrevious])

  if (isLoading) {
    return <VideoGridSkeleton count={3} />
  }

  if (shorts.length === 0) {
    return (
      <div className="flex-1 bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4 mx-auto">
            <svg className="w-8 h-8 text-muted-foreground" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
          <h3 className="text-foreground text-lg font-medium mb-2">No Shorts Available</h3>
          <p className="text-muted-foreground text-sm">Add some YouTube Shorts to get started</p>
        </div>
      </div>
    )
  }

  const currentShort = shorts[currentIndex]

  if (!currentShort) {
    return (
      <div className="flex-1 bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4 mx-auto">
            <svg className="w-8 h-8 text-muted-foreground" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2a10 10 0 0 1 10 10c0 5.5-4.5 10-10 10S2 17.5 2 12 6.5 2 12 2z" />
            </svg>
          </div>
          <h3 className="text-foreground text-lg font-medium mb-2">Error Loading Short</h3>
          <p className="text-muted-foreground text-sm">Please try refreshing the page</p>
        </div>
      </div>
    )
  }

  const videoId = getVideoId(currentShort.link)

  return (
    <div
      ref={containerRef}
      className="flex-1 bg-background relative overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="absolute top-6 right-6 bg-background/50 backdrop-blur-sm text-foreground text-sm px-3 py-2 rounded-full z-20">
        {currentIndex + 1} / {shorts.length}
      </div>

      <div ref={currentVideoRef} className="absolute inset-0 w-full h-full">
        {videoId ? (
          <div className="w-full h-full">
            <iframe
              src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${videoId}&rel=0&modestbranding=1&showinfo=0&iv_load_policy=3&fs=1&playsinline=1&start=0&end=0&cc_load_policy=0&hl=en&disablekb=1&modestbranding=1`}
              className="w-full h-full"
              frameBorder="0"
              allow="autoplay; encrypted-media"
              allowFullScreen
              title={currentShort.title}
            />
          </div>
        ) : (
          <div className="w-full h-full relative">
            {currentShort.thumbnail ? (
              <img
                src={currentShort.thumbnail || "/placeholder.svg"}
                alt={currentShort.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-muted flex items-center justify-center">
                <svg className="w-20 h-20 text-muted-foreground" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            )}
            <div className="absolute inset-0 bg-background/30"></div>
          </div>
        )}
      </div>

      <div className="absolute bottom-20 left-0 right-0 p-4 bg-gradient-to-t from-background/80 via-background/40 to-transparent z-20">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center flex-shrink-0">
            {currentShort.channelAvatar ? (
              <img
                src={currentShort.channelAvatar || "/placeholder.svg"}
                alt={currentShort.channel}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <span className="text-foreground text-sm font-medium">
                {currentShort.channel.charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="text-foreground font-medium text-base mb-1 line-clamp-2">{currentShort.title}</h3>
            <p className="text-muted-foreground text-sm">{currentShort.channel}</p>
          </div>
        </div>
      </div>

      <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none">
        <div className="text-muted-foreground/20 text-center">
          <div className="mb-2">
            <svg className="w-8 h-8 mx-auto" fill="currentColor" viewBox="0 0 24 24">
              <path d="M7 14l5-5 5 5z" />
            </svg>
            <p className="text-xs">Swipe up for next</p>
          </div>
          <div>
            <svg className="w-8 h-8 mx-auto" fill="currentColor" viewBox="0 0 24 24">
              <path d="M7 10l5 5 5-5z" />
            </svg>
            <p className="text-xs">Swipe down for previous</p>
          </div>
        </div>
      </div>

      <div className="absolute right-4 top-1/2 transform -translate-y-1/2 z-20 space-y-2">
        <button
          onClick={goToPrevious}
          disabled={currentIndex === 0 || isNavigating}
          className="w-10 h-10 bg-background/50 hover:bg-background/70 disabled:opacity-30 rounded-full flex items-center justify-center transition-all"
          aria-label="Previous short"
        >
          <svg className="w-5 h-5 text-foreground" fill="currentColor" viewBox="0 0 24 24">
            <path d="M7 14l5-5 5 5z" />
          </svg>
        </button>

        <button
          onClick={goToNext}
          disabled={currentIndex === shorts.length - 1 || isNavigating}
          className="w-10 h-10 bg-background/50 hover:bg-background/70 disabled:opacity-30 rounded-full flex items-center justify-center transition-all"
          aria-label="Next short"
        >
          <svg className="w-5 h-5 text-foreground" fill="currentColor" viewBox="0 0 24 24">
            <path d="M7 10l5 5 5-5z" />
          </svg>
        </button>
      </div>
    </div>
  )
}
