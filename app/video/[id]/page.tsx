"use client"

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState, useRef } from 'react'
import { useVideos } from '@/contexts/VideoContext'
import { Video } from '@/contexts/VideoContext'

export default function VideoPlayerPage() {
  const params = useParams()
  const router = useRouter()
  const { videos } = useVideos()
  const [video, setVideo] = useState<Video | null>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  
  // Extract id from params immediately to avoid enumeration error in Next.js 15
  // Access params.id directly and extract value without storing params reference
  const routeId = (() => {
    const id = params.id
    if (typeof id === 'string') return id
    if (Array.isArray(id) && id.length > 0) return id[0]
    return null
  })()

  useEffect(() => {
    if (routeId && videos.length > 0) {
      const foundVideo = videos.find(v => v.id === routeId)
      if (foundVideo) {
        setVideo(foundVideo)
      } else {
        // If video not found, redirect to home
        router.push('/')
      }
    }
  }, [routeId, videos, router])

  // Auto-rotate to landscape when video starts playing
  useEffect(() => {
    if (!video) return

    const lockOrientation = async () => {
      try {
        // Check if Screen Orientation API is available
        if (screen.orientation && (screen.orientation as any).lock) {
          // Lock to landscape
          await (screen.orientation as any).lock('landscape')
        } else if ((screen as any).lockOrientation) {
          // Fallback for older browsers
          ;(screen as any).lockOrientation('landscape')
        } else if ((screen as any).mozLockOrientation) {
          // Firefox
          ;(screen as any).mozLockOrientation('landscape')
        } else if ((screen as any).msLockOrientation) {
          // IE/Edge
          ;(screen as any).msLockOrientation('landscape')
        }
      } catch (error) {
        // Orientation lock may fail if not in fullscreen or user gesture required
        // This is expected in many browsers - orientation lock requires user interaction
        console.log('Could not lock orientation (may require user gesture):', error)
      }
    }

    // Try to lock orientation when component mounts
    // Note: Some browsers require a user gesture, so this may not work immediately
    lockOrientation()

    // Listen for iframe load and user interactions
    const iframe = iframeRef.current
    if (iframe) {
      const handleLoad = () => {
        // Try again when iframe loads
        setTimeout(lockOrientation, 500)
      }
      
      // Also try on user interaction (click/touch) which is required in some browsers
      const handleUserInteraction = () => {
        lockOrientation()
      }

      iframe.addEventListener('load', handleLoad)
      // Listen for clicks/touches on the iframe container
      const container = iframe.parentElement
      if (container) {
        container.addEventListener('click', handleUserInteraction, { once: true })
        container.addEventListener('touchstart', handleUserInteraction, { once: true })
      }

      return () => {
        iframe.removeEventListener('load', handleLoad)
        if (container) {
          container.removeEventListener('click', handleUserInteraction)
          container.removeEventListener('touchstart', handleUserInteraction)
        }
        // Unlock orientation when leaving
        try {
          if (screen.orientation && screen.orientation.unlock) {
            screen.orientation.unlock()
          } else if ((screen as any).unlockOrientation) {
            ;(screen as any).unlockOrientation()
          } else if ((screen as any).mozUnlockOrientation) {
            ;(screen as any).mozUnlockOrientation()
          } else if ((screen as any).msUnlockOrientation) {
            ;(screen as any).msUnlockOrientation()
          }
        } catch (error) {
          // Ignore unlock errors
        }
      }
    }
  }, [video])

  if (!video) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    )
  }

  // Extract video ID from YouTube URL
  const getVideoId = (url: string) => {
    try {
      const urlObj = new URL(url)
      if (urlObj.searchParams.has('v')) {
        return urlObj.searchParams.get('v')
      }
      // Handle youtu.be URLs
      if (urlObj.hostname === 'youtu.be') {
        return urlObj.pathname.slice(1)
      }
      return null
    } catch (error) {
      console.error('Error parsing URL:', error)
      return null
    }
  }

  const videoId = getVideoId(video.link)

  if (!videoId) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white">Invalid video URL</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Sticky Top Bar with Back Button */}
      <div className="sticky top-0 z-50 flex items-center px-4 py-3 bg-black/90 backdrop-blur-sm">
        <button
          onClick={() => router.push('/')}
          className="w-8 h-8 rounded-full hover:bg-white/10 transition-colors flex items-center justify-center"
        >
          <img src="/icons/Back.svg" alt="Back" className="w-5 h-5" />
        </button>
        <div className="ml-3 flex-1">
          <h1 className="text-white text-sm font-medium line-clamp-1">{video.title}</h1>
        </div>
      </div>

      {/* Sticky Video Player Section */}
      <div className="sticky top-14 z-40 w-full aspect-video bg-black">
        {/* YouTube Embed with Native Controls */}
        <iframe
          ref={iframeRef}
          src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&controls=1&showinfo=1&iv_load_policy=3&fs=1`}
          className="w-full h-full"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        ></iframe>
      </div>

      {/* Video Details Section */}
      <div className="px-4 py-4 border-b border-[#272727]">
        <div className="flex items-start gap-3">
          {/* Real Channel Avatar */}
          <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0">
            {video.channelAvatar ? (
              <img 
                src={video.channelAvatar} 
                alt={video.channel}
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Fallback to placeholder if image fails to load
                  const target = e.target as HTMLImageElement
                  target.style.display = 'none'
                  target.nextElementSibling?.classList.remove('hidden')
                }}
              />
            ) : null}
            {/* Fallback placeholder */}
            <div className={`w-full h-full bg-gray-800 flex items-center justify-center ${video.channelAvatar ? 'hidden' : ''}`}>
              <div className="w-6 h-6 bg-gray-600 rounded"></div>
            </div>
          </div>
          
          <div className="flex-1">
            <h1 className="text-white text-sm font-medium mb-1">{video.title}</h1>
            <p className="text-[#666] text-xs">{video.channel}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
