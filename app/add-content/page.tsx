"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useVideos } from "@/contexts/VideoContext"
import { Plus, ClipboardPaste, Search, Link as LinkIcon, CheckCircle2 } from "lucide-react"
import Image from "next/image"
import { debounce } from "@/lib/performance"
import { useToast } from "@/hooks/use-toast"

type TabType = "link" | "search"

interface SearchResult {
  videoId: string
  title: string
  description: string
  thumbnail: string
  channelTitle: string
  publishedAt: string
  duration: string
  viewCount: string
  channelAvatar: string
}

export default function AddContentPage() {
  const router = useRouter()
  const { addVideo, videos } = useVideos()
  const { toast } = useToast()
  const toastRef = useRef(toast)
  
  // Keep toast ref updated
  useEffect(() => {
    toastRef.current = toast
  }, [toast])
  
  const [activeTab, setActiveTab] = useState<TabType>("search")
  const [contentType, setContentType] = useState<"video" | "shorts">("video")
  const [isLibraryMode, setIsLibraryMode] = useState(false)
  const [videoLinks, setVideoLinks] = useState<string[]>([""])
  
  // Check if accessed from library (videos only)
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search)
    const typeParam = searchParams.get("type")
    if (typeParam === "video") {
      setContentType("video")
      setIsLibraryMode(true)
    }
  }, [])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  // Search state
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState("")
  const [addingVideoId, setAddingVideoId] = useState<string | null>(null)
  const [addedVideoIds, setAddedVideoIds] = useState<Set<string>>(new Set())
  const [nextPageToken, setNextPageToken] = useState<string | null>(null)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const observerRef = useRef<IntersectionObserver | null>(null)
  const loadMoreRef = useRef<HTMLDivElement | null>(null)

  const addVideoField = () => {
    setVideoLinks([...videoLinks, ""])
  }

  const removeVideoField = (index: number) => {
    if (videoLinks.length > 1) {
      setVideoLinks(videoLinks.filter((_, i) => i !== index))
    }
  }

  const updateVideoLink = (index: number, value: string) => {
    const newLinks = [...videoLinks]
    newLinks[index] = value
    setVideoLinks(newLinks)
    setError("")
    setSearchError("")
  }

  // Extract video ID from URL for duplicate checking
  const extractVideoId = (url: string): string | null => {
    try {
      const urlObj = new URL(url.startsWith("http") ? url : `https://${url}`)
      if (urlObj.searchParams.has("v")) {
        return urlObj.searchParams.get("v")
      }
      if (urlObj.hostname === "youtu.be") {
        return urlObj.pathname.slice(1)
      }
      return null
    } catch {
      return null
    }
  }

  // Validate YouTube URL
  const isValidYouTubeUrl = (url: string): boolean => {
    if (!url.trim()) return false
    const normalizedUrl = url.startsWith("http") ? url : `https://${url}`
    try {
      const urlObj = new URL(normalizedUrl)
      return (
        (urlObj.hostname.includes("youtube.com") || urlObj.hostname.includes("youtu.be")) &&
        (urlObj.searchParams.has("v") || urlObj.hostname.includes("youtu.be"))
      )
    } catch {
      return false
    }
  }

  const handleSubmit = async () => {
    const validLinks = videoLinks.filter((link) => link.trim())
    if (validLinks.length === 0) {
      setError("Please enter at least one valid YouTube URL")
      toast({
        title: "Validation Error",
        description: "Please enter at least one valid YouTube URL",
        variant: "destructive",
      })
      return
    }

    // Validate all URLs
    const invalidLinks = validLinks.filter((link) => !isValidYouTubeUrl(link))
    if (invalidLinks.length > 0) {
      const errorMsg = invalidLinks.length === 1 
        ? "Please enter a valid YouTube URL" 
        : `${invalidLinks.length} URLs are invalid. Please enter valid YouTube URLs`
      setError(errorMsg)
      toast({
        title: "Validation Error",
        description: errorMsg,
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)
    setError("")
    let successCount = 0
    let errorCount = 0
    const errors: string[] = []
    const addedVideoIds = new Set<string>() // Track videos added in this batch

    try {
      // Load current videos from IndexedDB for accurate duplicate detection
      const { getItem } = await import("@/lib/idb")
      const currentVideosData = await getItem("kidstube-videos")
      const currentVideosList = currentVideosData ? JSON.parse(currentVideosData) : videos

      for (const link of validLinks) {
        try {
          const videoId = extractVideoId(link.trim())
          if (videoId) {
            // Check for duplicates in existing videos and current batch
            const isDuplicate = 
              currentVideosList.some((v: any) => {
                const existingId = extractVideoId(v.link)
                return existingId === videoId
              }) || addedVideoIds.has(videoId)
            
            if (isDuplicate) {
              errors.push(`Video already exists in library`)
              errorCount++
              continue
            }
            
            // Track this video as added
            addedVideoIds.add(videoId)
          }

          // Add timeout protection
          const addVideoPromise = addVideo({
            title: "",
            description: "",
            link: link.trim(),
            thumbnail: "",
            channel: "",
            views: "",
            timestamp: "",
            duration: "",
            channelAvatar: "",
            contentType: contentType,
            isShorts: contentType === "shorts",
          })

          const timeoutPromise = new Promise((_, reject) => {
            setTimeout(() => reject(new Error("Request timed out")), 30000)
          })

          await Promise.race([addVideoPromise, timeoutPromise])
          successCount++
        } catch (err) {
          let errorMsg = "Failed to add video"
          if (err instanceof Error) {
            if (err.message.includes("timeout")) {
              errorMsg = "Request timed out"
            } else if (err.message.includes("network") || err.message.includes("fetch")) {
              errorMsg = "Network error. Please check your connection."
            } else if (err.message.includes("YouTube") || err.message.includes("URL")) {
              errorMsg = err.message
            } else {
              errorMsg = err.message
            }
          }
          errors.push(errorMsg)
          errorCount++
        }
      }

      if (successCount > 0) {
        toast({
          title: "Success!",
          description: `${successCount} ${successCount === 1 ? "video" : "videos"} added successfully${errorCount > 0 ? ` (${errorCount} failed)` : ""}`,
          variant: "default",
        })
        // Clear the form
        setVideoLinks([""])
        setError("")
      }

      if (errorCount > 0 && successCount === 0) {
        const errorMsg = errors[0] || "Failed to add content"
        setError(errorMsg)
        toast({
          title: "Error",
          description: errorMsg,
          variant: "destructive",
        })
      } else if (errorCount > 0) {
        const errorMsg = `${errorCount} ${errorCount === 1 ? "video" : "videos"} failed to add`
        setError(errorMsg)
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to add content"
      setError(errorMsg)
      toast({
        title: "Error",
        description: errorMsg,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    router.back()
  }

  const handlePaste = (index: number) => {
    const input = inputRefs.current[index]
    if (input) {
      input.focus()
      input.select()
      try {
        document.execCommand("paste")
      } catch (err) {
        console.log("[v0] Input focused for manual paste")
      }
    }
  }

  // Search functionality
  const performSearch = useCallback(async (query: string, pageToken?: string | null) => {
    if (!query.trim()) {
      setSearchResults([])
      setNextPageToken(null)
      return
    }

    // Validate query length
    if (query.trim().length > 100) {
      setSearchError("Search query is too long (max 100 characters)")
      return
    }

    // If loading more, use isLoadingMore, otherwise use isSearching
    if (pageToken) {
      setIsLoadingMore(true)
    } else {
      setIsSearching(true)
      setSearchResults([]) // Clear previous results for new search
      setNextPageToken(null)
    }
    setSearchError("")

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 second timeout

      const url = new URL("/api/youtube/search", window.location.origin)
      url.searchParams.set("q", query.trim())
      url.searchParams.set("maxResults", "20")
      if (pageToken) {
        url.searchParams.set("pageToken", pageToken)
      }

      const response = await fetch(url.toString(), { signal: controller.signal })
      
      clearTimeout(timeoutId)

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error("Too many requests. Please try again later.")
        } else if (response.status >= 500) {
          throw new Error("Server error. Please try again later.")
        }
        const errorData = await response.json().catch(() => ({ error: "Search failed" }))
        throw new Error(errorData.error || "Search failed")
      }

      const data = await response.json()
      
      if (!data.items || !Array.isArray(data.items)) {
        throw new Error("Invalid response from server")
      }

      if (pageToken) {
        // Append to existing results, filtering out duplicates
        setSearchResults((prev) => {
          const existingIds = new Set(prev.map((r) => r.videoId))
          const newItems = data.items.filter((item: SearchResult) => !existingIds.has(item.videoId))
          return [...prev, ...newItems]
        })
      } else {
        // Replace results for new search
        setSearchResults(data.items || [])
      }

      // Update next page token
      setNextPageToken(data.nextPageToken || null)
    } catch (err) {
      let errorMessage = "Failed to search videos"
      
      if (err instanceof Error) {
        if (err.name === "AbortError") {
          errorMessage = "Request timed out. Please try again."
        } else if (err.message.includes("fetch")) {
          errorMessage = "Network error. Please check your connection."
        } else {
          errorMessage = err.message
        }
      }
      
      setSearchError(errorMessage)
      if (!pageToken) {
        setSearchResults([])
      }
      
      // Only show toast for non-empty search queries and initial searches
      if (query.trim() && !pageToken) {
        toastRef.current({
          title: "Search Error",
          description: errorMessage,
          variant: "destructive",
        })
      }
    } finally {
      if (pageToken) {
        setIsLoadingMore(false)
      } else {
        setIsSearching(false)
      }
    }
  }, [])

  // Debounced search for suggestions
  const debouncedSearchRef = useRef<ReturnType<typeof debounce> | undefined>(undefined)

  useEffect(() => {
    debouncedSearchRef.current = debounce((query: string) => {
      performSearch(query)
    }, 500)
  }, [performSearch])

  // Handle search query change with debounced suggestions
  const handleSearchQueryChange = (value: string) => {
    setSearchQuery(value)
    if (value.trim() && debouncedSearchRef.current) {
      debouncedSearchRef.current(value)
    } else {
      setSearchResults([])
      setIsSearching(false)
    }
  }

  const handleSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      performSearch(searchQuery)
    }
  }

  // Handle Cmd+A / Ctrl+A for select all
  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Allow Cmd+A (Mac) or Ctrl+A (Windows/Linux) to select all
    if ((e.metaKey || e.ctrlKey) && e.key === "a") {
      e.preventDefault()
      const input = e.currentTarget
      input.select()
    }
  }

  // Load more results when scrolling to bottom
  const loadMoreResults = useCallback(() => {
    if (isLoadingMore || !nextPageToken || !searchQuery.trim()) return
    performSearch(searchQuery, nextPageToken)
  }, [isLoadingMore, nextPageToken, searchQuery, performSearch])

  // Intersection Observer for infinite scroll
  useEffect(() => {
    if (!loadMoreRef.current) return

    if (observerRef.current) {
      observerRef.current.disconnect()
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && nextPageToken && !isLoadingMore) {
          loadMoreResults()
        }
      },
      { threshold: 0.1 }
    )

    observerRef.current.observe(loadMoreRef.current)

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect()
      }
    }
  }, [nextPageToken, isLoadingMore, loadMoreResults])

  // Check if video is already in library
  const isVideoInLibrary = (videoId: string): boolean => {
    return videos.some((v) => {
      const existingId = extractVideoId(v.link)
      return existingId === videoId
    })
  }

  const handleAddFromSearch = async (result: SearchResult) => {
    // Validate result data
    if (!result.videoId || !result.title) {
      toast({
        title: "Invalid Video",
        description: "This video cannot be added. Missing required information.",
        variant: "destructive",
      })
      return
    }

    // Check for duplicates
    const videoUrl = `https://www.youtube.com/watch?v=${result.videoId}`
    const isDuplicate = isVideoInLibrary(result.videoId)

    if (isDuplicate) {
      toast({
        title: "Video Already Added",
        description: "This video is already in your library",
        variant: "destructive",
      })
      return
    }

    setAddingVideoId(result.videoId)
    setError("")

    try {
      // Add timeout protection
      const addVideoPromise = addVideo({
        title: result.title,
        description: result.description || "",
        link: videoUrl,
        thumbnail: result.thumbnail || "",
        channel: result.channelTitle || "Unknown Channel",
        views: result.viewCount || "0",
        timestamp: result.publishedAt || "",
        duration: result.duration || "Unknown",
        channelAvatar: result.channelAvatar || "",
        contentType: contentType,
        isShorts: contentType === "shorts",
      })

      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error("Request timed out")), 30000)
      })

      await Promise.race([addVideoPromise, timeoutPromise])

      // Mark as added
      setAddedVideoIds((prev) => new Set(prev).add(result.videoId))
      
      toast({
        title: "Video Added!",
        description: result.title.length > 50 ? `${result.title.substring(0, 50)}...` : result.title,
        variant: "default",
      })
    } catch (err) {
      let errorMessage = "Failed to add video"
      
      if (err instanceof Error) {
        if (err.message.includes("timeout") || err.name === "AbortError") {
          errorMessage = "Request timed out. Please try again."
        } else if (err.message.includes("fetch") || err.message.includes("network")) {
          errorMessage = "Network error. Please check your connection."
        } else if (err.message.includes("YouTube") || err.message.includes("URL")) {
          errorMessage = err.message
        } else {
          errorMessage = err.message || "Failed to add video"
        }
      }
      
      setError(errorMessage)
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setAddingVideoId(null)
    }
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-black border-b border-[#272727]">
        <div className="flex items-center gap-2">
          <h1 className="text-white text-lg font-medium">Add videos</h1>
        </div>
        <button
          onClick={handleClose}
          className="w-8 h-8 rounded-full hover:bg-white/10 transition-colors flex items-center justify-center"
        >
          <img src="/icons/Close.svg" alt="Close" className="w-5 h-5" />
        </button>
      </div>

      {/* Main Content */}
      <div className="px-4 py-4">
        <div className="max-w-2xl mx-auto">
          {/* Tabs */}
          <div className="flex gap-2 mb-6">
            <button
              type="button"
              onClick={() => setActiveTab("search")}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-200 ${
                activeTab === "search" ? "bg-white text-black" : "bg-[#272727] text-white"
              }`}
            >
              <Search className="w-4 h-4" />
              <span className="text-xs font-normal">Search</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("link")}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-200 ${
                activeTab === "link" ? "bg-white text-black" : "bg-[#272727] text-white"
              }`}
            >
              <LinkIcon className="w-4 h-4" />
              <span className="text-xs font-normal">Link</span>
            </button>
          </div>

          {/* Content Type Selection - Hide if accessed from library (videos only) */}
          {!isLibraryMode && (
            <div className="flex gap-2 mb-6">
              <button
                type="button"
                onClick={() => setContentType("video")}
                className={`flex items-center justify-center px-4 py-2 rounded-full transition-all duration-200 ${
                  contentType === "video" ? "bg-white text-black" : "bg-[#272727] text-white"
                }`}
              >
                <span className="text-xs font-normal">Videos</span>
              </button>
              <button
                type="button"
                onClick={() => setContentType("shorts")}
                className={`flex items-center justify-center px-4 py-2 rounded-full transition-all duration-200 ${
                  contentType === "shorts" ? "bg-white text-black" : "bg-[#272727] text-white"
                }`}
              >
                <span className="text-xs font-normal">Shorts</span>
              </button>
            </div>
          )}

          {/* Error Message */}
          {(error || searchError) && (
            <div className="mb-4 p-3 bg-[#BB2619]/10 border border-[#BB2619]/20 rounded-lg">
              <p className="text-[#BB2619] text-sm font-medium">{error || searchError}</p>
            </div>
          )}

          {/* Link Tab Content */}
          {activeTab === "link" && (
            <>
          <div className="space-y-2">
            {videoLinks.map((link, index) => (
              <div key={index}>
                <div className="flex gap-2 items-end">
                  <div className="flex-1">
                    {index === 0 && (
                      <label className="mb-2 block font-normal text-xs text-muted-foreground">
                        {contentType === "video" ? "YouTube Video Link" : "YouTube Shorts Link"} *
                      </label>
                    )}
                    <div className="relative">
                      <Input
                        ref={(el) => { inputRefs.current[index] = el }}
                        placeholder="https://youtube.com/watch?v=..."
                        value={link}
                        onChange={(e) => updateVideoLink(index, e.target.value)}
                        className="bg-[#1a1a1a] border-[#1a1a1a] text-white pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => handlePaste(index)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded hover:bg-white/10 transition-colors"
                        title="Click to paste"
                      >
                        <ClipboardPaste className="w-4 h-4 text-muted-foreground hover:text-white" />
                      </button>
                    </div>
                  </div>
                  {videoLinks.length > 1 && (
                    <button
                      onClick={() => removeVideoField(index)}
                      className={`w-8 h-8 rounded-full hover:bg-white/10 transition-colors flex items-center justify-center ${
                        index === 0 ? "mt-8" : ""
                      }`}
                    >
                      <img src="/icons/Close.svg" alt="Remove" className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Add Another Video Button */}
          <button
            type="button"
            onClick={addVideoField}
            className="flex items-center gap-2 text-white hover:text-white/80 transition-colors mt-4"
          >
            <Plus className="w-5 h-5" />
            <span className="text-sm font-medium">Add Another {contentType === "video" ? "Video" : "Short"}</span>
          </button>

          {/* Submit Button */}
          <div className="mt-8">
            <Button
              onClick={handleSubmit}
              disabled={isLoading || !videoLinks.some((link) => link.trim())}
              className="w-full h-10 text-base font-bold bg-[#BB2619] hover:bg-[#a0221a] text-white border-0 transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
            >
              {isLoading ? "Adding..." : "Add videos"}
            </Button>
          </div>
            </>
          )}

          {/* Search Tab Content */}
          {activeTab === "search" && (
            <div className="flex flex-col h-[calc(100vh-220px)]">
              {/* Search Bar */}
              <div className="relative mb-4">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <Search className="w-4 h-4 text-[#666]" />
                </div>
                <Input
                  placeholder="Search YouTube videos..."
                  value={searchQuery}
                  onChange={(e) => handleSearchQueryChange(e.target.value)}
                  onKeyPress={handleSearchKeyPress}
                  onKeyDown={handleSearchKeyDown}
                  className="bg-[#1a1a1a] border-[#1a1a1a] text-white flex-1 pl-10 pr-10 rounded-full"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("")
                      setSearchResults([])
                      setSearchError("")
                      setNextPageToken(null)
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-white/10 transition-colors"
                    title="Clear search"
                  >
                    <img src="/icons/Close.svg" alt="Clear" className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Search Results */}
              {searchResults.length > 0 && (
                <div className="space-y-2 flex-1 overflow-y-auto min-h-0">
                  {searchResults.map((result, index) => (
                    <div
                      key={`${result.videoId}-${index}`}
                      className="bg-[#1a1a1a] rounded-lg p-2.5 hover:bg-[#272727] transition-colors duration-200 px-2 py-2"
                    >
                      <div className="flex gap-4">
                        {/* Thumbnail */}
                        <div className="relative w-24 h-15 bg-[#0f0f0f] rounded-lg overflow-hidden flex-shrink-0">
                          {result.thumbnail ? (
                            <img
                              src={result.thumbnail}
                              alt={result.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-[#272727] flex items-center justify-center">
                              <svg className="w-8 h-8 text-[#d9d9d9]" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M8 5v14l11-7z" />
                              </svg>
                            </div>
                          )}
                          {result.duration && result.duration !== "Unknown" && (
                            <div className="absolute bottom-1 right-1 bg-black/80 text-white text-xs px-1 py-0.5 rounded">
                              {result.duration}
                            </div>
                          )}
                        </div>

                        {/* Video Info */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-white font-medium mb-1 line-clamp-2 text-sm">{result.title}</h3>
                          <p className="text-[#666666] text-xs">{result.channelTitle}</p>
                        </div>

                        {/* Add Button */}
                        <div className="flex items-center justify-center">
                          {addedVideoIds.has(result.videoId) || isVideoInLibrary(result.videoId) ? (
                            <div className="h-10 w-10 flex items-center justify-center text-green-500 animate-in fade-in zoom-in duration-300">
                              <CheckCircle2 className="w-7 h-7" />
                            </div>
                          ) : (
                            <Button
                              onClick={() => handleAddFromSearch(result)}
                              disabled={addingVideoId === result.videoId}
                              variant="secondary"
                              size="icon"
                              className="h-10 w-10"
                            >
                              {addingVideoId === result.videoId ? (
                                <div className="w-6 h-6 border-[3px] border-green-500 border-t-transparent rounded-full animate-spin" />
                              ) : (
                                <Plus className="w-5 h-5" />
                              )}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {/* Load more trigger element */}
                  {nextPageToken && (
                    <div ref={loadMoreRef} className="py-4 flex justify-center">
                      {isLoadingMore ? (
                        <div className="flex items-center gap-2 text-[#d9d9d9] text-sm">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Loading more...</span>
                        </div>
                      ) : (
                        <div className="h-4" /> // Invisible spacer for intersection observer
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Loading State */}
              {isSearching && searchResults.length === 0 && (
                <div className="text-center py-12">
                  <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                  <p className="text-[#d9d9d9] text-sm">Searching...</p>
                </div>
              )}

              {/* Empty State */}
              {!isSearching && searchResults.length === 0 && searchQuery && (
                <div className="text-center py-12">
                  <p className="text-[#d9d9d9] text-sm">No results found. Try a different search term.</p>
                </div>
              )}

              {/* Initial State */}
              {!isSearching && searchResults.length === 0 && !searchQuery && (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center max-w-xs mx-auto">
                    <Search className="w-12 h-12 text-[#666] mx-auto mb-4" />
                    <p className="text-[#d9d9d9] text-sm">Search for YouTube videos to add to your library</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
