"use client"

import { useState } from "react"
import { Trash2, VideoIcon, PlaySquare } from "lucide-react"
import Image from "next/image"
import { useVideos } from "@/contexts/VideoContext"

interface ManageLibraryProps {
  onClose: () => void
}

export default function ManageLibrary({ onClose }: ManageLibraryProps) {
  const { videos, deleteVideo } = useVideos()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTab, setSelectedTab] = useState<"all" | "videos" | "shorts">("all")
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  // Filter videos based on search and tab
  const filteredVideos = videos.filter((video) => {
    const matchesSearch =
      video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      video.channel.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesTab =
      selectedTab === "all"
        ? true
        : selectedTab === "shorts"
          ? video.isShorts || video.contentType === "shorts"
          : !video.isShorts && video.contentType !== "shorts"

    return matchesSearch && matchesTab
  })

  const handleSelectItem = (id: string) => {
    const newSelected = new Set(selectedItems)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedItems(newSelected)
  }

  const handleSelectAll = () => {
    if (selectedItems.size === filteredVideos.length) {
      setSelectedItems(new Set())
    } else {
      setSelectedItems(new Set(filteredVideos.map((v) => v.id)))
    }
  }

  const handleDeleteSelected = () => {
    selectedItems.forEach((id) => deleteVideo(id))
    setSelectedItems(new Set())
    setShowDeleteConfirm(false)
  }

  return (
    <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-end">
      <div className="w-full bg-[#1a1a1a] rounded-t-2xl max-h-[85vh] flex flex-col animate-in slide-in-from-bottom duration-300">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-[#272727]">
          <h2 className="text-white text-lg font-semibold">Manage Library</h2>
          <button onClick={onClose} className="text-[#999] hover:text-white transition-colors">
            <Image src="/icons/Close.svg" alt="Close" width={20} height={20} className="object-contain" />
          </button>
        </div>

        {/* Search */}
        <div className="px-4 py-3 border-b border-[#272727]">
          <input
            type="text"
            placeholder="Search videos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#272727] text-white placeholder-[#666] px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#ff0000]"
          />
        </div>

        {/* Tabs */}
        <div className="flex gap-2 px-4 py-3 border-b border-[#272727]">
          <button
            onClick={() => setSelectedTab("all")}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              selectedTab === "all" ? "bg-[#ff0000] text-white" : "bg-[#272727] text-[#999] hover:text-white"
            }`}
          >
            All ({videos.length})
          </button>
          <button
            onClick={() => setSelectedTab("videos")}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              selectedTab === "videos" ? "bg-[#ff0000] text-white" : "bg-[#272727] text-[#999] hover:text-white"
            }`}
          >
            Videos ({videos.filter((v) => !v.isShorts && v.contentType !== "shorts").length})
          </button>
          <button
            onClick={() => setSelectedTab("shorts")}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              selectedTab === "shorts" ? "bg-[#ff0000] text-white" : "bg-[#272727] text-[#999] hover:text-white"
            }`}
          >
            Shorts ({videos.filter((v) => v.isShorts || v.contentType === "shorts").length})
          </button>
        </div>

        {/* Selection Controls */}
        {selectedItems.size > 0 && (
          <div className="flex items-center justify-between px-4 py-2 bg-[#272727] border-b border-[#3a3a3a]">
            <span className="text-white text-sm">{selectedItems.size} selected</span>
            <div className="flex gap-2">
              <button
                onClick={handleSelectAll}
                className="px-3 py-1.5 text-sm text-white hover:text-[#ff0000] transition-colors"
              >
                {selectedItems.size === filteredVideos.length ? "Deselect All" : "Select All"}
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="px-3 py-1.5 bg-[#ff0000] text-white rounded-full text-sm font-medium hover:bg-[#cc0000] transition-colors flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
          </div>
        )}

        {/* Video List */}
        <div className="flex-1 overflow-y-auto px-4 py-3">
          {filteredVideos.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-[#666] text-sm">No videos found</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredVideos.map((video) => (
                <div
                  key={video.id}
                  onClick={() => handleSelectItem(video.id)}
                  className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${
                    selectedItems.has(video.id)
                      ? "bg-[#ff0000]/20 border border-[#ff0000]"
                      : "bg-[#272727] hover:bg-[#3a3a3a]"
                  }`}
                >
                  {/* Checkbox */}
                  <div
                    className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                      selectedItems.has(video.id) ? "bg-[#ff0000] border-[#ff0000]" : "border-[#666]"
                    }`}
                  >
                    {selectedItems.has(video.id) && (
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>

                  {/* Thumbnail */}
                  <div className="w-24 h-14 bg-[#1a1a1a] rounded overflow-hidden flex-shrink-0 relative">
                    {video.thumbnail ? (
                      <img
                        src={video.thumbnail || "/placeholder.svg"}
                        alt={video.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        {video.isShorts || video.contentType === "shorts" ? (
                          <PlaySquare className="w-6 h-6 text-[#666]" />
                        ) : (
                          <VideoIcon className="w-6 h-6 text-[#666]" />
                        )}
                      </div>
                    )}
                    {video.duration && (
                      <div className="absolute bottom-1 right-1 bg-black/80 text-white text-xs px-1 rounded">
                        {video.duration}
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white text-sm font-medium truncate">{video.title}</h3>
                    <p className="text-[#999] text-xs truncate mt-0.5">{video.channel}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[#666] text-xs">{video.views}</span>
                      <span className="text-[#666] text-xs">•</span>
                      <span className="text-[#666] text-xs">
                        {video.isShorts || video.contentType === "shorts" ? "Short" : "Video"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Delete Confirmation */}
        {showDeleteConfirm && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#1a1a1a] rounded-lg p-5 max-w-sm w-full border border-[#3a3a3a]">
              <h3 className="text-white text-lg font-semibold mb-2">Delete Videos?</h3>
              <p className="text-[#999] text-sm mb-5">
                Are you sure you want to delete {selectedItems.size} {selectedItems.size === 1 ? "video" : "videos"}?
                This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 px-4 py-2.5 bg-[#272727] text-white rounded-full text-sm font-medium hover:bg-[#3a3a3a] transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteSelected}
                  className="flex-1 px-4 py-2.5 bg-[#ff0000] text-white rounded-full text-sm font-medium hover:bg-[#cc0000] transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
