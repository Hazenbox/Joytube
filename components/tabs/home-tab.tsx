"use client"

import { useState, useEffect, useCallback, useRef, useMemo } from "react"
import VideoCard from "@/components/video-card"
import FilterChips from "@/components/filter-chips"
import { useVideos } from "@/contexts/VideoContext"

const filters = [
  { id: "all", label: "All", active: true },
  { id: "today", label: "Today", active: false },
  { id: "continue", label: "Continue watching", active: false },
  { id: "unwatched", label: "Unwatched", active: false },
]

export default function HomeTab() {
  const [activeFilter, setActiveFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [displayedContent, setDisplayedContent] = useState<any[]>([])
  const [contentStats, setContentStats] = useState<any>({})
  const observerRef = useRef<IntersectionObserver | null>(null)
  const loadingRef = useRef<HTMLDivElement>(null)

  // Add safety check for context
  let videos: any[] = []
  let channels: any[] = []
  let getVideosByFilter: any = () => []
  let getVideosOnly: any = () => []
  let getPlaylistsOnly: any = () => []
  let getHomePageContent: any = () => []
  let getHomePageContentPaginated: any = () => []
  let getContentCounts: any = () => ({})
  let addVideo: any = () => {}

  const context = useVideos()
  if (context) {
    videos = context.getVideosByFilter(activeFilter)
    channels = context.channels
    getVideosByFilter = context.getVideosByFilter
    getVideosOnly = context.getVideosOnly
    getPlaylistsOnly = context.getPlaylistsOnly
    getHomePageContent = context.getHomePageContent
    getHomePageContentPaginated = context.getHomePageContentPaginated
    getContentCounts = context.getContentCounts
    addVideo = context.addVideo
  } else {
    console.log("⚠️ VideoContext not ready yet, using fallback data")
    // Fallback to empty array if context is not ready
  }

  // Get all home page content for pagination - use useMemo to prevent infinite loops
  // Depend on context's actual data, not the reassigned variables
  const allHomeContent = useMemo(() => {
    if (!context) return []
    return context.getHomePageContent()
  }, [context?.videos?.length, context?.channels?.length])

  // Debug logging in useEffect to avoid hydration issues
  // Only log when content actually changes (by length and first item ID to detect real changes)
  useEffect(() => {
    if (allHomeContent.length > 0 && process.env.NODE_ENV === 'development') {
      console.log("🏠 Home page content loaded:", allHomeContent.length, "items")
      console.log(
        "🏠 Content types:",
        allHomeContent.map((item: any) => ({
          id: item.id,
          title: item.title,
          contentType: item.contentType,
          isShorts: item.isShorts,
        })),
      )
    }
  }, [allHomeContent.length, allHomeContent[0]?.id])

  // Update content stats for debugging - only when content actually changes
  useEffect(() => {
    if (allHomeContent.length > 0) {
      const stats = getContentCounts()
      setContentStats(stats)
      // Only log stats in development mode
      if (process.env.NODE_ENV === 'development') {
        console.log("📊 Content Stats:", stats)
      }
    }
  }, [allHomeContent.length]) // Only depend on length, not the entire array

  // Update displayed content when page changes
  useEffect(() => {
    if (allHomeContent.length === 0) return

    // For the first page, show ALL content instead of limiting to 50
    if (currentPage === 1) {
      const allContent = getHomePageContent()
      setDisplayedContent(allContent)
      if (process.env.NODE_ENV === 'development') {
        console.log(`📄 Page ${currentPage}: Loaded ALL ${allContent.length} items`)
      }
    } else {
      // For subsequent pages, use pagination (though this shouldn't happen now)
      const newContent = getHomePageContentPaginated(currentPage, 50)
      setDisplayedContent((prev) => [...prev, ...newContent])
      if (process.env.NODE_ENV === 'development') {
        console.log(`📄 Page ${currentPage}: Loaded ${newContent.length} additional items`)
      }
    }
  }, [currentPage, allHomeContent.length])

  // Check if there's more content to load
  useEffect(() => {
    const hasMoreContent = currentPage * 50 < allHomeContent.length
    setHasMore(hasMoreContent)
    if (process.env.NODE_ENV === 'development') {
      console.log(`🔍 Has more content: ${hasMoreContent} (Page ${currentPage}, Total: ${allHomeContent.length})`)
    }
  }, [currentPage, allHomeContent.length])

  // Reset pagination and refresh content when videos change
  useEffect(() => {
    setCurrentPage(1)
    setHasMore(true)
    setDisplayedContent([])

    // Force refresh of displayed content when videos change
    if (allHomeContent.length > 0) {
      // Show ALL content on first load, not just 50
      const allContent = getHomePageContent()
      setDisplayedContent(allContent)
      if (process.env.NODE_ENV === 'development') {
        console.log("🔄 Refreshed content after videos change:", allContent.length, "items (showing all content)")
      }

      // Update hasMore based on actual content
      setHasMore(false) // No more content to load since we're showing all
    }
  }, [allHomeContent.length])

  // Intersection Observer for infinite scroll
  const lastElementRef = useCallback(
    (node: HTMLDivElement) => {
      if (isLoadingMore) return

      if (observerRef.current) observerRef.current.disconnect()

      observerRef.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          loadMore()
        }
      })

      if (node) observerRef.current.observe(node)
    },
    [hasMore, isLoadingMore],
  )

  // Load more content
  const loadMore = useCallback(() => {
    if (isLoadingMore || !hasMore) return

    console.log("🔄 Loading more content...")
    setIsLoadingMore(true)
    setTimeout(() => {
      setCurrentPage((prev) => prev + 1)
      setIsLoadingMore(false)
    }, 300)
  }, [isLoadingMore, hasMore])

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Filter Chips */}
      <FilterChips filters={filters} activeFilter={activeFilter} onFilterChange={setActiveFilter} />

      {/* Content Grid */}
      {displayedContent.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
          <div className="w-16 h-16 bg-card rounded-full flex items-center justify-center mb-[0]">
            <div className="w-8 h-8 bg-destructive rounded-full flex items-center justify-center">
              <div className="w-0 h-0 border-l-[6px] border-l-foreground border-t-[4px] border-t-transparent border-b-[4px] border-b-transparent ml-0.5"></div>
            </div>
          </div>
          <h3 className="text-foreground font-medium mb-2 text-base">No videos yet</h3>
          <p className="text-muted-foreground text-xs">Add videos to your library to see them here</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 px-4 pb-4 pt-4">
            {displayedContent.map((content: any, index: number) => (
              <div
                key={content.id}
                ref={index === displayedContent.length - 1 ? lastElementRef : null}
                className="animate-in fade-in slide-in-from-bottom-4 duration-300"
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <VideoCard video={content} />
              </div>
            ))}
          </div>

          {/* Loading indicator */}
          {isLoadingMore && (
            <div className="flex justify-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
            </div>
          )}

          {/* End of content indicator */}
          {!hasMore && displayedContent.length > 0 && (
            <div className="text-center py-4 text-[#d9d9d9] px-7 text-xs opacity-45">
              You've reached the end of your content ({displayedContent.length} items)
            </div>
          )}
        </>
      )}
    </div>
  )
}
