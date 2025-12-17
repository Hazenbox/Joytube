"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Upload } from "lucide-react"
import Image from "next/image"
import type { Video, Channel } from "@/contexts/VideoContext"
import { useToast } from "@/hooks/use-toast"

interface ImportResult {
  success: number
  duplicates: number
  failed: number
  errors: string[]
}

interface LibraryShareImportProps {
  existingVideos: Video[]
  existingChannels: Channel[]
  onImport: (videos: Omit<Video, "id" | "addedAt">[], channels: Omit<Channel, "id" | "addedAt">[]) => Promise<void>
  onClose: () => void
}

export default function LibraryShareImport({
  existingVideos,
  existingChannels,
  onImport,
  onClose,
}: LibraryShareImportProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    if (selectedFile) {
      processFile(selectedFile)
    }
  }, [selectedFile])

  // Validate YouTube video ID
  const isValidYouTubeId = (id: string): boolean => {
    return /^[a-zA-Z0-9_-]{11}$/.test(id)
  }

  // Extract video ID from URL
  const extractVideoId = (url: string): string | null => {
    try {
      const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
        /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
        /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
      ]

      for (const pattern of patterns) {
        const match = url.match(pattern)
        if (match) return match[1]
      }
      return null
    } catch {
      return null
    }
  }

  const processFile = async (file: File) => {
    setIsProcessing(true)

    try {
      const text = await file.text()
      const data = JSON.parse(text)

      // Check structure
      if (!data.version || !data.videos || !data.channels) {
        toast({
          title: "Invalid File",
          description: "This doesn't look like a JoyTube library file.",
          variant: "destructive",
        })
        setIsProcessing(false)
        onClose()
        return
      }

      // Validate and filter videos
      const validVideos: any[] = []
      let duplicateCount = 0
      let failedCount = 0

      for (const video of data.videos) {
        // Check if video already exists
        const isDuplicate = existingVideos.some((v) => v.link === video.link)
        if (isDuplicate) {
          duplicateCount++
          continue
        }

        // Validate video ID
        const videoId = extractVideoId(video.link)
        if (!videoId || !isValidYouTubeId(videoId)) {
          failedCount++
          continue
        }

        // Validate required fields
        if (!video.title || !video.link) {
          failedCount++
          continue
        }

        validVideos.push(video)
      }

      // Validate and filter channels
      const validChannels: any[] = []

      for (const channel of data.channels) {
        // Check if channel already exists
        const isDuplicate = existingChannels.some((c) => c.channelUrl === channel.channelUrl)
        if (isDuplicate) {
          duplicateCount++
          continue
        }

        // Validate required fields
        if (!channel.name || !channel.channelUrl) {
          failedCount++
          continue
        }

        validChannels.push(channel)
      }

      // Import if we have valid items
      if (validVideos.length > 0 || validChannels.length > 0) {
        // Prepare videos for import
        const videosToImport = validVideos.map((v) => ({
          title: v.title,
          description: v.description || "",
          link: v.link,
          thumbnail: v.thumbnail || "",
          channel: v.channel || "",
          views: v.views || "0",
          timestamp: v.timestamp || new Date().toISOString(),
          duration: v.duration || "",
          channelAvatar: v.channelAvatar || "",
          contentType: v.contentType || "video",
          isShorts: v.isShorts || false,
        }))

        // Prepare channels for import
        const channelsToImport = validChannels.map((c) => ({
          name: c.name,
          avatar: c.avatar || "",
          subscriberCount: c.subscriberCount || "0",
          videoCount: c.videoCount || "0",
          description: c.description || "",
          channelUrl: c.channelUrl,
        }))

        await onImport(videosToImport, channelsToImport)

        const totalAdded = videosToImport.length + channelsToImport.length
        toast({
          title: "Library Imported!",
          description: `Added ${totalAdded} ${totalAdded === 1 ? "item" : "items"} to your library${duplicateCount > 0 ? `. Skipped ${duplicateCount} duplicates` : ""}.`,
        })
      } else {
        toast({
          title: "Nothing to Import",
          description: "All items are already in your library or invalid.",
          variant: "destructive",
        })
      }

      setIsProcessing(false)
      onClose()
    } catch (error) {
      console.error("Import error:", error)
      toast({
        title: "Import Failed",
        description: "Couldn't read the library file. Please try again.",
        variant: "destructive",
      })
      setIsProcessing(false)
      onClose()
    }
  }

  // Handle file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-end justify-center z-50">
      <div className="bg-[#1a1a1a] border-t border-[#3a3a3a] rounded-t-2xl w-full max-w-lg animate-in slide-in-from-bottom duration-300">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#272727]">
          <h2 className="text-white font-semibold text-base">Import Library</h2>
          <button onClick={onClose} className="text-[#999] hover:text-white transition-colors" disabled={isProcessing}>
            <Image src="/icons/Close.svg" alt="Close" width={20} height={20} className="object-contain" />
          </button>
        </div>

        {/* Content */}
        <div className="px-4 py-5">
          <p className="text-[#d9d9d9] text-sm text-center mb-4">
            {isProcessing ? "Adding to your library..." : "Add videos from a friend's library or restore your backup"}
          </p>

          {isProcessing ? (
            <div className="flex flex-col items-center justify-center py-8">
              <div className="w-12 h-12 border-4 border-[#BB2619] border-t-transparent rounded-full animate-spin mb-3"></div>
              <p className="text-[#999] text-sm">Processing library...</p>
            </div>
          ) : (
            <>
              <input
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
                disabled={isProcessing}
              />
              <label
                htmlFor="file-upload"
                className="flex items-center justify-center gap-2 bg-[#BB2619] hover:bg-[#a0221a] text-white py-2.5 rounded-full transition-colors cursor-pointer text-sm font-medium"
              >
                <Upload className="w-4 h-4" />
                <span>Choose Library File</span>
              </label>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
