"use client"

import { useState } from "react"
import { User, Users, Calendar, Link } from "lucide-react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Channel } from "@/contexts/VideoContext"

interface ChannelModalProps {
  channel?: Channel
  onSave: (channelData: Omit<Channel, "id" | "addedAt">) => Promise<void>
  onClose: () => void
}

export default function ChannelModal({ channel, onSave, onClose }: ChannelModalProps) {
  const [name, setName] = useState(channel?.name || "")
  const [description, setDescription] = useState(channel?.description || "")
  const [channelUrl, setChannelUrl] = useState(channel?.channelUrl || "")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !channelUrl.trim()) return

    setIsLoading(true)
    try {
      await onSave({
        name: name.trim(),
        description: description.trim(),
        channelUrl: channelUrl.trim(),
        avatar: "", // Will be fetched from YouTube API later
        subscriberCount: "Unknown",
        videoCount: "Unknown",
      })
      onClose()
    } catch (error) {
      console.error("Error saving channel:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end justify-center z-50">
      <div className="bg-[#272727] rounded-t-lg p-6 w-full max-w-md max-h-[80vh] overflow-y-auto">
        {/* Handle Bar */}
        <div className="flex justify-center mb-4">
          <div className="w-12 h-1 bg-[#555] rounded-full"></div>
        </div>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-white text-xl font-medium">
            {channel ? "Edit Channel" : "Add Channel"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-[#d9d9d9] hover:text-white transition-colors"
          >
            <Image src="/icons/Close.svg" alt="Close" width={20} height={20} className="object-contain" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Channel Name */}
          <div>
            <label className="text-white text-sm font-medium mb-2 block flex items-center gap-2">
              <User className="w-4 h-4" />
              Channel Name *
            </label>
            <Input
              placeholder="Enter channel name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-[#0f0f0f] border-[#0f0f0f] text-white"
              required
            />
          </div>

          {/* Channel URL */}
          <div>
            <label className="text-white text-sm font-medium mb-2 block flex items-center gap-2">
              <Link className="w-4 h-4" />
              Channel URL *
            </label>
            <Input
              placeholder="https://youtube.com/channel/..."
              value={channelUrl}
              onChange={(e) => setChannelUrl(e.target.value)}
              className="bg-[#0f0f0f] border-[#0f0f0f] text-white"
              required
            />
            <p className="text-[#d9d9d9] text-xs mt-1">
              YouTube channel URL (e.g., youtube.com/channel/...)
            </p>
          </div>

          {/* Description */}
          <div>
            <label className="text-white text-sm font-medium mb-2 block flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Description (Optional)
            </label>
            <Textarea
              placeholder="Enter channel description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-[#0f0f0f] border-[#0f0f0f] text-white resize-none"
              rows={3}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              onClick={onClose}
              className="flex-1 bg-transparent border-[#d9d9d9] text-[#d9d9d9] hover:bg-[#d9d9d9] hover:text-black"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !name.trim() || !channelUrl.trim()}
              className="flex-1 bg-[#BB2619] hover:bg-[#a0221a] text-white"
            >
              {isLoading ? "Adding..." : channel ? "Update Channel" : "Add Channel"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
