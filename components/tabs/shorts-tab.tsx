"use client"

import type React from "react"
import { useState, useEffect, useCallback, useRef } from "react"
import { useVideos } from "@/contexts/VideoContext"

export default function ShortsTab() {
  const { videos, getShortsOnly } = useVideos()

  // Core state
  const [shorts, setShorts] = useState<any[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isNavigating, setIsNavigating] = useState(false)

  // Touch state for swipe detection
  const [touchStart, setTouchStart] = useState(0)
  const [touchEnd, setTouchEnd] = useState(0)

  // Refs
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
    }
  }, [videos, getShortsOnly])

  // Extract video ID from YouTube URL
  const getVideoId = useCallback((url: string): string | null => {
    try {
      const urlObj = new URL(url)

      // Handle YouTube Shorts URLs
      if (urlObj.hostname === "youtube.com" && urlObj.pathname.startsWith("/shorts/")) {
        return urlObj.pathname.split("/shorts/")[1]?.split("?")[0] || null
      }

      // Handle regular YouTube URLs
      if (urlObj.searchParams.has("v")) {
        return urlObj.searchParams.get("v")
      }

      // Handle youtu.be URLs
      if (urlObj.hostname === "youtu.be") {
        return urlObj.pathname.slice(1).split("?")[0] || null
      }

      return null
    } catch (error) {
      console.error("[v0] Error parsing URL:", error)
      return null
    }
  }, [])

  // Navigation functions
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
    const touch = e.touches[0]
    setTouchStart(touch.clientY)
    setTouchEnd(touch.clientY)
  }, [])

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0]
    setTouchEnd(touch.clientY)
  }, [])

  const handleTouchEnd = useCallback(() => {
    if (!touchStart || !touchEnd || isNavigating) {
      return
    }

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

  // Keyboard navigation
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

  // Render logic
  if (isLoading || shorts.length === 0) {
    return (
      <div className="flex-1 bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-card rounded-full flex items-center justify-center mx-auto mb-0">
            <div className="w-8 h-8 bg-destructive rounded-full flex items-center justify-center">
              <div className="w-0 h-0 border-l-[6px] border-l-foreground border-t-[4px] border-t-transparent border-b-[4px] border-b-transparent ml-0.5"></div>
            </div>
          </div>
          <h3 className="text-foreground font-medium mb-2 text-base">
            {isLoading ? "Loading Shorts..." : "No shorts yet"}
          </h3>
          <p className="text-muted-foreground text-xs">
            {isLoading
              ? "Please wait while we load your shorts"
              : "Add YouTube Shorts to your library to see them here"}
          </p>
        </div>
      </div>
    )
  }

  const currentShort = shorts[currentIndex]

  if (!currentShort) {
    return (
      <div className="flex-1 bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-card rounded-full flex items-center justify-center mb-3 mx-auto">
            <div className="w-8 h-8 bg-destructive rounded-full flex items-center justify-center">
              <div className="w-0 h-0 border-l-[6px] border-l-foreground border-t-[4px] border-t-transparent border-b-[4px] border-b-transparent ml-0.5"></div>
            </div>
          </div>
          <h3 className="text-foreground text-base font-medium mb-2">Error Loading Short</h3>
          <p className="text-muted-foreground text-sm">Please try refreshing the page</p>
        </div>
      </div>
    )
  }

  const videoId = getVideoId(currentShort.link)

  return (
    <div
      ref={containerRef}
      className="flex-1 bg-black relative overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{ touchAction: "pan-y" }}
    >
      {/* Current Video Container - Full Screen */}
      <div ref={currentVideoRef} className="absolute inset-0 w-full h-full">
        {videoId ? (
          <iframe
            key={`${videoId}-${currentIndex}`}
            src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${videoId}&rel=0&modestbranding=1&showinfo=0&iv_load_policy=3&fs=0&playsinline=1&disablekb=1&cc_load_policy=0&enablejsapi=1&origin=${typeof window !== "undefined" ? window.location.origin : ""}`}
            title={currentShort.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        ) : (
          // Fallback Thumbnail
          <div className="w-full h-full relative">
            {currentShort.thumbnail ? (
              <img
                src={currentShort.thumbnail || "/placeholder.svg"}
                alt={currentShort.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-card flex items-center justify-center">
                <svg className="w-20 h-20 text-muted-foreground" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            )}
            <div className="absolute inset-0 bg-black/30"></div>
          </div>
        )}
      </div>

      {/* Video Info Overlay - Above Bottom Navigation */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-20 pointer-events-none">
        <div className="flex items-start gap-3">
          {/* Channel Avatar */}
          <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center flex-shrink-0">
            {currentShort.channelAvatar ? (
              <img
                src={currentShort.channelAvatar || "/placeholder.svg"}
                alt={currentShort.channel}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <span className="text-white text-sm font-medium">{currentShort.channel.charAt(0).toUpperCase()}</span>
            )}
          </div>

          {/* Video Details */}
          <div className="flex-1 min-w-0">
            <h3 className="text-white font-medium text-sm mb-1 line-clamp-2">{currentShort.title}</h3>
            <p className="text-[#d9d9d9] text-xs">{currentShort.channel}</p>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="absolute right-4 top-1/2 transform -translate-y-1/2 z-30 space-y-2 pointer-events-auto">
        <button
          onClick={goToPrevious}
          disabled={currentIndex === 0 || isNavigating}
          className="w-10 h-10 bg-black/50 hover:bg-black/70 disabled:opacity-30 rounded-full flex items-center justify-center transition-all"
          aria-label="Previous short"
        >
          <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M7 14l5-5 5 5z" />
          </svg>
        </button>

        <button
          onClick={goToNext}
          disabled={currentIndex === shorts.length - 1 || isNavigating}
          className="w-10 h-10 bg-black/50 hover:bg-black/70 disabled:opacity-30 rounded-full flex items-center justify-center transition-all"
          aria-label="Next short"
        >
          <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M7 10l5 5 5-5z" />
          </svg>
        </button>
      </div>
    </div>
  )
}
