"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useVideos } from "@/contexts/VideoContext"

export default function SubscriptionsTab() {
  const [currentPage, setCurrentPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [showUnsubscribeConfirm, setShowUnsubscribeConfirm] = useState<string | null>(null)
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [lastUnsubscribedChannel, setLastUnsubscribedChannel] = useState<string | null>(null)
  const observerRef = useRef<IntersectionObserver | null>(null)
  
  // Add safety check for context
  let videos: any[] = []
  let getSubscriptions: any = () => []
  let getVideosOnly: any = () => []
  let getShortsOnly: any = () => []
  let channels: any[] = []
  let deleteVideo: any = () => {}
  let addVideo: any = () => {}
  
  try {
    const context = useVideos()
    videos = context.getSubscriptions()
    getSubscriptions = context.getSubscriptions
    getVideosOnly = context.getVideosOnly
    getShortsOnly = context.getShortsOnly
    channels = context.channels
    deleteVideo = context.deleteVideo
    addVideo = context.addVideo
  } catch (error) {
    console.log('⚠️ VideoContext not ready yet, using fallback data')
    // Fallback to empty array if context is not ready
  }

  // Store deleted videos for undo functionality
  const [deletedVideos, setDeletedVideos] = useState<{ [channelName: string]: any[] }>({})

  // Handle unsubscribe confirmation
  const handleUnsubscribe = (channelName: string) => {
    setShowUnsubscribeConfirm(channelName)
  }

  // Confirm unsubscribe and remove videos
  const confirmUnsubscribe = (channelName: string) => {
    try {
      // Get all videos from this channel
      const channelVideos = allSubscriptionContent.filter(video => video.channel === channelName)
      
      // Store videos for potential undo
      setDeletedVideos(prev => ({
        ...prev,
        [channelName]: channelVideos
      }))
      
      // Remove all videos from this channel
      channelVideos.forEach(video => {
        deleteVideo(video.id)
      })
      
      // Show success toast
      setToastMessage(`Unsubscribed from ${channelName}`)
      setShowToast(true)
      setLastUnsubscribedChannel(channelName)
      
      // Hide confirmation dialog
      setShowUnsubscribeConfirm(null)
      
      // Auto-hide toast after 3 seconds
      setTimeout(() => {
        setShowToast(false)
        setLastUnsubscribedChannel(null)
      }, 3000)
      
    } catch (error) {
      console.error('Error unsubscribing:', error)
      setToastMessage('Error unsubscribing from channel')
      setShowToast(true)
      setTimeout(() => setShowToast(false), 3000)
    }
  }

  // Handle undo action - restore deleted videos
  const handleUndo = async () => {
    if (lastUnsubscribedChannel && deletedVideos[lastUnsubscribedChannel]) {
      try {
        const videosToRestore = deletedVideos[lastUnsubscribedChannel]
        
        // Restore all videos from this channel
        for (const video of videosToRestore) {
          await addVideo({
            title: video.title,
            description: video.description,
            link: video.link,
            thumbnail: video.thumbnail,
            channel: video.channel,
            views: video.views,
            timestamp: video.timestamp,
            duration: video.duration,
            channelAvatar: video.channelAvatar,
            contentType: video.contentType,
            isShorts: video.isShorts
          })
        }
        
        // Remove from deleted videos storage
        setDeletedVideos(prev => {
          const newDeleted = { ...prev }
          delete newDeleted[lastUnsubscribedChannel]
          return newDeleted
        })
        
        // Show success message
        setToastMessage(`Restored ${videosToRestore.length} videos from ${lastUnsubscribedChannel}`)
        setShowToast(true)
        setTimeout(() => setShowToast(false), 2000)
        
      } catch (error) {
        console.error('Error restoring videos:', error)
        setToastMessage('Error restoring videos')
        setShowToast(true)
        setTimeout(() => setShowToast(false), 2000)
      }
    }
    
    setShowToast(false)
    setLastUnsubscribedChannel(null)
  }

  // Get videos and shorts for subscriptions (from channels)
  const subscriptionVideos = getVideosOnly()
  const subscriptionShorts = getShortsOnly()
  const allSubscriptionContent = [...subscriptionVideos, ...subscriptionShorts]

  // Group videos by channel with real data
  const videosByChannel: { [key: string]: any[] } = allSubscriptionContent.reduce((acc: { [key: string]: any[] }, video: any) => {
    const channel = video.channel || 'Unknown Channel'
    if (!acc[channel]) {
      acc[channel] = []
    }
    acc[channel].push(video)
    return acc
  }, {})

  // Get channel metadata for display
  const getChannelMetadata = (channelName: string) => {
    // First try to find channel in channels array
    const channel = channels.find(c => c.name === channelName || channelName.includes(c.name))
    
    // If channel found, use its data
    if (channel) {
      return {
        name: channel.name,
        avatar: channel.avatar || '',
        description: channel.description || ''
      }
    }
    
    // If channel not found, try to get avatar from videos
    const channelVideos = allSubscriptionContent.filter(video => video.channel === channelName)
    const videoWithAvatar = channelVideos.find(video => video.channelAvatar)
    
    return {
      name: channelName,
      avatar: videoWithAvatar?.channelAvatar || '',
      description: ''
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-4 border-b border-[#272727]">
        <h1 className="text-white text-xl font-medium mb-4">Subscriptions</h1>

        {allSubscriptionContent.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="w-16 h-16 bg-[#272727] rounded-full flex items-center justify-center mb-4">
              <div className="w-8 h-8 bg-[#ff0000] rounded-full flex items-center justify-center">
                <div className="w-4 h-4 border-l-4 border-l-white border-t-2 border-t-transparent border-b-2 border-b-transparent ml-0.5"></div>
              </div>
            </div>
            <h3 className="text-white text-lg font-medium mb-2">No subscriptions yet</h3>
            <p className="text-[#d9d9d9] text-sm">Add YouTube channels to see their content here</p>
          </div>
        ) : (
          <>
            {/* Descriptive Copy */}
            <div className="mb-4 px-1">
              <p className="text-[#666666] text-sm leading-relaxed">
                Videos are fetched from these channels. Click unsubscribe to remove them.
              </p>
            </div>
            
            <div className="space-y-2">
              {Object.entries(videosByChannel).map(([channelName, channelVideos]) => {
                const channelMetadata = getChannelMetadata(channelName)
                
                return (
                  <div key={channelName} className="space-y-3">
                    {/* Channel Header */}
                    <div className="flex items-center gap-3 p-3 bg-[#1a1a1a] rounded-lg">
                      <div className="w-12 h-12 bg-[#0f0f0f] rounded-full flex items-center justify-center overflow-hidden">
                        {channelMetadata.avatar ? (
                          <img 
                            src={channelMetadata.avatar} 
                            alt={channelMetadata.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              // Hide image on error and show fallback
                              const target = e.target as HTMLImageElement
                              target.style.display = 'none'
                              target.nextElementSibling?.classList.remove('hidden')
                            }}
                          />
                        ) : null}
                        <div className={`w-8 h-8 bg-gradient-to-br from-[#5ca4f8] to-[#4ECDC4] rounded-full flex items-center justify-center ${channelMetadata.avatar ? 'hidden' : ''}`}>
                          <span className="text-white text-sm font-bold">{channelMetadata.name.charAt(0).toUpperCase()}</span>
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-white text-sm font-medium line-clamp-1">{channelMetadata.name}</h3>
                        <p className="text-[#d9d9d9] text-xs mt-1">{channelVideos.length} videos</p>
                      </div>
                      <button 
                        onClick={() => handleUnsubscribe(channelName)}
                        className="px-3 py-1.5 bg-[#272727] hover:bg-[#3a3a3a] text-[#d9d9d9] text-xs font-medium rounded-full transition-colors"
                      >
                        Unsubscribe
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}

        {/* Unsubscribe Confirmation Dialog */}
        {showUnsubscribeConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-[#1a1a1a] rounded-lg p-6 max-w-md mx-4">
              <h3 className="text-white text-lg font-medium mb-4">Unsubscribe from Channel?</h3>
              <p className="text-[#d9d9d9] text-sm mb-6">
                This will remove all videos from <strong>{showUnsubscribeConfirm}</strong> from your library.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowUnsubscribeConfirm(null)}
                  className="flex-1 px-4 py-2 bg-[#272727] hover:bg-[#3a3a3a] text-white text-sm font-medium rounded transition-colors border border-[#3a3a3a]"
                >
                  Cancel
                </button>
                <button
                  onClick={() => confirmUnsubscribe(showUnsubscribeConfirm)}
                  className="flex-1 px-4 py-2 bg-[#BB2619] hover:bg-[#a0221a] text-white text-sm font-medium rounded transition-colors"
                >
                  Unsubscribe
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toast Message */}
        {showToast && (
          <div className="fixed bottom-4 right-4 bg-[#1a1a1a] border border-[#3a3a3a] rounded-lg p-4 shadow-lg z-50 max-w-sm">
            <div className="flex items-center justify-between">
              <span className="text-white text-sm">{toastMessage}</span>
              {lastUnsubscribedChannel && (
                <button
                  onClick={handleUndo}
                  className="ml-3 px-3 py-1 bg-[#BB2619] hover:bg-[#a0221a] text-white text-xs font-medium rounded transition-colors"
                >
                  Undo
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
