"use client"

import type React from "react"

import { useState, useEffect, useCallback, useRef, useMemo } from "react"
import VideoCard from "@/components/video-card"
import FilterChips from "@/components/filter-chips"
import { useVideos } from "@/contexts/VideoContext"
import { VideoGridSkeleton } from "@/components/ui/video-grid-skeleton"

const filters = [
  { id: "all", label: "All", active: true },
  { id: "today", label: "Today", active: false },
  { id: "continue", label: "Continue watching", active: false },
  { id: "unwatched", label: "Unwatched", active: false },
]

const ITEM_HEIGHT = 140
const OVERSCAN = 5

export default function HomeTab() {
  const [activeFilter, setActiveFilter] = useState("all")
  const [isInitialLoading, setIsInitialLoading] = useState(true)
  const [scrollTop, setScrollTop] = useState(0)
  const [containerHeight, setContainerHeight] = useState(0)

  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const resizeObserverRef = useRef<ResizeObserver | null>(null)

  const context = useVideos()
  const getHomePageContent = context?.getHomePageContent || (() => [])

  const allHomeContent = getHomePageContent()

  const { visibleItems, totalHeight, offsetY } = useMemo(() => {
    if (containerHeight === 0 || allHomeContent.length === 0) {
      return { visibleItems: [], totalHeight: 0, offsetY: 0 }
    }

    const startIndex = Math.max(0, Math.floor(scrollTop / ITEM_HEIGHT) - OVERSCAN)
    const endIndex = Math.min(
      allHomeContent.length - 1,
      Math.ceil((scrollTop + containerHeight) / ITEM_HEIGHT) + OVERSCAN,
    )

    const visibleItems = allHomeContent.slice(startIndex, endIndex + 1).map((item, index) => ({
      item,
      index: startIndex + index,
    }))

    const totalHeight = allHomeContent.length * ITEM_HEIGHT
    const offsetY = startIndex * ITEM_HEIGHT

    return { visibleItems, totalHeight, offsetY }
  }, [scrollTop, containerHeight, allHomeContent])

  // Initial loading effect
  useEffect(() => {
    if (allHomeContent.length > 0) {
      setIsInitialLoading(false)
    }
  }, [allHomeContent.length])

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement
    setScrollTop(target.scrollTop)
  }, [])

  useEffect(() => {
    const container = scrollContainerRef.current
    if (!container) return

    const updateHeight = () => {
      setContainerHeight(container.clientHeight)
    }

    updateHeight()

    resizeObserverRef.current = new ResizeObserver(updateHeight)
    resizeObserverRef.current.observe(container)

    return () => {
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect()
      }
    }
  }, [])

  return (
    <div className="flex flex-col h-full">
      {/* Filter Chips */}
      <FilterChips filters={filters} activeFilter={activeFilter} onFilterChange={setActiveFilter} />

      {/* Content Grid with Virtual Scrolling */}
      {isInitialLoading ? (
        <VideoGridSkeleton count={6} />
      ) : allHomeContent.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="w-16 h-16 bg-[#272727] rounded-full flex items-center justify-center mb-4">
            <div className="w-8 h-8 bg-[#ff0000] rounded-full flex items-center justify-center">
              <div className="w-4 h-4 border-l-4 border-l-white border-t-2 border-t-transparent border-b-2 border-b-transparent ml-0.5"></div>
            </div>
          </div>
          <h3 className="text-white text-lg font-medium mb-2">No videos yet</h3>
          <p className="text-[#d9d9d9] text-sm">Add videos to your library to see them here</p>
        </div>
      ) : (
        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto" onScroll={handleScroll}>
          <div style={{ height: `${totalHeight}px`, position: "relative" }}>
            <div style={{ transform: `translateY(${offsetY}px)` }} className="px-4">
              <div className="grid grid-cols-1 gap-4">
                {visibleItems.map(({ item, index }) => (
                  <div key={`${item.id}-${index}`} style={{ height: `${ITEM_HEIGHT}px` }}>
                    <VideoCard video={item} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* End of content indicator */}
          {allHomeContent.length > 0 && scrollTop + containerHeight >= totalHeight - 100 && (
            <div className="text-center py-4 text-[#d9d9d9] text-sm">
              You've reached the end of your content ({allHomeContent.length} items)
            </div>
          )}
        </div>
      )}
    </div>
  )
}
