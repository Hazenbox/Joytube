"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useVideos } from '@/contexts/VideoContext'
import Image from 'next/image'

export default function AddContentPage() {
  const router = useRouter()
  const { addVideo } = useVideos()
  const [contentType, setContentType] = useState<'video' | 'shorts'>('video')
  const [link, setLink] = useState('')
  const [bulkVideos, setBulkVideos] = useState([''])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async () => {
    if (!link.trim()) return

    setIsLoading(true)
    setError('')

    try {
      if (contentType === 'video') {
        // Handle single video
        await addVideo({
          title: '',
          description: '',
          link: link.trim(),
          thumbnail: '',
          channel: '',
          views: '',
          timestamp: '',
          duration: '',
          channelAvatar: '',
          contentType: 'video',
          isShorts: false
        })
        
        // Handle bulk videos if any
        for (const bulkLink of bulkVideos) {
          if (bulkLink.trim()) {
            await addVideo({
              title: '',
              description: '',
              link: bulkLink.trim(),
              thumbnail: '',
              channel: '',
              views: '',
              timestamp: '',
              duration: '',
              channelAvatar: '',
              contentType: 'video',
              isShorts: false
            })
          }
        }
      } else if (contentType === 'shorts') {
        await addVideo({
          title: '',
          description: '',
          link: link.trim(),
          thumbnail: '',
          channel: '',
          views: '',
          timestamp: '',
          duration: '',
          channelAvatar: '',
          contentType: 'shorts',
          isShorts: true
        })
      }

      // Close the modal and return to library page
      router.push('/library')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add content')
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    // Ensure we return to library page when closing the modal
    router.push('/library')
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-black border-b border-[#272727]">
        <div className="flex items-center gap-2">
          <h1 className="text-white text-lg font-medium">Add Content</h1>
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
          {/* Content Type Selection */}
          <div className="flex gap-2 mb-6">
            <button
              type="button"
              onClick={() => setContentType('video')}
              className={`flex items-center justify-center px-4 py-2 rounded-full transition-all duration-200 ${
                contentType === 'video' 
                  ? 'bg-white text-black' 
                  : 'bg-[#272727] text-white'
              }`}
            >
              <span className="text-xs font-normal">Videos</span>
            </button>
            <button
              type="button"
              onClick={() => setContentType('shorts')}
              className={`flex items-center justify-center px-4 py-2 rounded-full transition-all duration-200 ${
                contentType === 'shorts' 
                  ? 'bg-white text-black' 
                  : 'bg-[#272727] text-white'
              }`}
            >
              <span className="text-xs font-normal">Shorts</span>
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-[#BB2619]/10 border border-[#BB2619]/20 rounded-lg">
              <p className="text-[#BB2619] text-sm font-medium">{error}</p>
            </div>
          )}

          {/* Form Content */}
          {contentType === 'video' ? (
            /* Videos Input */
            <div className="space-y-4">
              <div>
                <label className="text-white text-sm font-medium mb-2 block">YouTube Video Link *</label>
                <Input
                  placeholder="https://youtube.com/watch?v=..."
                  value={link}
                  onChange={(e) => {
                    setLink(e.target.value)
                    setError("")
                  }}
                  className="bg-[#1a1a1a] border-[#1a1a1a] text-white"
                />
                <p className="text-[#666] text-xs mt-1.5">Enter YouTube video URL</p>
              </div>
              
              {/* Bulk Videos Section */}
              <div>
                {bulkVideos.map((bulkLink, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <Input
                      placeholder="https://youtube.com/watch?v=..."
                      value={bulkLink}
                      onChange={(e) => {
                        const newBulkVideos = [...bulkVideos]
                        newBulkVideos[index] = e.target.value
                        setBulkVideos(newBulkVideos)
                      }}
                      className="bg-[#1a1a1a] border-[#1a1a1a] text-white"
                    />
                    {bulkVideos.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const newBulkVideos = bulkVideos.filter((_, i) => i !== index)
                          setBulkVideos(newBulkVideos)
                        }}
                        className="p-2 text-[#d9d9d9] hover:text-white transition-colors"
                      >
                        <Image src="/icons/Close.svg" alt="Remove" width={20} height={20} className="object-contain" />
                      </button>
                    )}
                  </div>
                ))}
                <Button
                  type="button"
                  onClick={() => setBulkVideos([...bulkVideos, ''])}
                  className="w-full mt-2 bg-[#272727] hover:bg-[#3a3a3a] text-white"
                >
                  + Add Another Video
                </Button>
              </div>
            </div>
          ) : (
            /* Shorts Input */
            <div>
              <label className="text-white text-sm font-medium mb-2 block">YouTube Shorts Link *</label>
              <Input
                placeholder="https://youtube.com/watch?v=..."
                value={link}
                onChange={(e) => {
                  setLink(e.target.value)
                  setError("")
                }}
                className="bg-[#1a1a1a] border-[#1a1a1a] text-white"
              />
              <p className="text-[#666] text-xs mt-1.5">Enter YouTube video URL</p>
            </div>
          )}

          {/* Submit Button */}
          <div className="mt-8">
            <Button
              onClick={handleSubmit}
              disabled={isLoading || !link.trim()}
              className="w-full h-12 text-lg font-bold bg-[#BB2619] hover:bg-[#a0221a] text-white border-0 transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
            >
              {isLoading ? "Adding..." : "Add Content"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
