// Enhanced YouTube Data Fetcher Utility
// Uses multiple approaches to get comprehensive video data

export interface YouTubeVideoData {
  title: string
  description: string
  thumbnail: string
  channel: string
  duration: string
  views: string
  publishedAt: string
}

// Extract video ID from various YouTube URL formats
export function extractVideoId(url: string): string | null {
  try {
    const urlObj = new URL(url)
    
    // Handle youtube.com/watch?v=VIDEO_ID
    if (urlObj.hostname.includes('youtube.com') && urlObj.searchParams.has('v')) {
      return urlObj.searchParams.get('v')
    }
    
    // Handle youtu.be/VIDEO_ID
    if (urlObj.hostname.includes('youtu.be')) {
      return urlObj.pathname.slice(1)
    }
    
    // Handle youtube.com/embed/VIDEO_ID
    if (urlObj.pathname.startsWith('/embed/')) {
      return urlObj.pathname.split('/')[2]
    }
    
    return null
  } catch {
    return null
  }
}

// Generate thumbnail URLs from video ID
export function getThumbnailUrls(videoId: string): {
  default: string
  medium: string
  high: string
  maxres: string
} {
  return {
    default: `https://img.youtube.com/vi/${videoId}/default.jpg`,
    medium: `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`,
    high: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    maxres: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
  }
}

// Try to fetch video data using oEmbed (limited data)
export async function fetchVideoDataOEmbed(url: string): Promise<Partial<YouTubeVideoData> | null> {
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`
    const response = await fetch(oembedUrl)
    
    if (!response.ok) return null
    
    const data = await response.json()
    
    return {
      title: data.title || '',
      description: '', // oEmbed doesn't provide description
      thumbnail: data.thumbnail_url || '',
      channel: data.author_name || 'Unknown Channel',
      duration: '', // oEmbed doesn't provide duration
      views: '', // oEmbed doesn't provide views
      publishedAt: '' // oEmbed doesn't provide publish date
    }
  } catch (error) {
    console.error('Error fetching oEmbed data:', error)
    return null
  }
}

// Enhanced video data fetcher with comprehensive data
export async function fetchVideoData(url: string): Promise<YouTubeVideoData> {
  const videoId = extractVideoId(url)
  
  if (!videoId) {
    throw new Error('Invalid YouTube URL')
  }
  
  // Try oEmbed first for basic data
  const oembedData = await fetchVideoDataOEmbed(url)
  
  // Get thumbnail URLs
  const thumbnails = getThumbnailUrls(videoId)
  
  // Try to fetch duration (this might take a moment)
  let duration = 'Unknown'
  try {
    duration = await fetchVideoDuration(videoId)
  } catch (error) {
    console.log('Duration fetch failed, using fallback')
  }
  
  // Generate channel avatar
  const channelName = oembedData?.channel || 'YouTube Channel'
  const channelAvatar = generateChannelAvatar(channelName)
  
  // Return comprehensive data
  return {
    title: oembedData?.title || `Video ${videoId}`,
    description: oembedData?.description || 'No description available',
    thumbnail: oembedData?.thumbnail || thumbnails.high,
    channel: channelName,
    duration: duration,
    views: oembedData?.views || 'Unknown views',
    publishedAt: oembedData?.publishedAt || new Date().toISOString()
  }
}

// Fetch video duration using YouTube iframe API
export async function fetchVideoDuration(videoId: string): Promise<string> {
  return new Promise((resolve) => {
    // Create a temporary iframe to get video duration
    const iframe = document.createElement('iframe')
    iframe.style.display = 'none'
    iframe.src = `https://www.youtube.com/embed/${videoId}?enablejsapi=1`
    
    iframe.onload = () => {
      try {
        // Try to get duration from iframe
        const iframeWindow = iframe.contentWindow as any
        if (iframeWindow && iframeWindow.postMessage) {
          iframeWindow.postMessage('{"event":"listening"}', '*')
          
          // Listen for duration response
          const messageHandler = (event: MessageEvent) => {
            if (event.data && event.data.event === 'onReady') {
              // Extract duration from iframe
              const duration = iframeWindow.duration || 'Unknown'
              document.body.removeChild(iframe)
              window.removeEventListener('message', messageHandler)
              resolve(duration)
            }
          }
          
          window.addEventListener('message', messageHandler)
          
          // Fallback timeout
          setTimeout(() => {
            document.body.removeChild(iframe)
            window.removeEventListener('message', messageHandler)
            resolve('Unknown')
          }, 5000)
        } else {
          document.body.removeChild(iframe)
          resolve('Unknown')
        }
      } catch (error) {
        document.body.removeChild(iframe)
        resolve('Unknown')
      }
    }
    
    iframe.onerror = () => {
      document.body.removeChild(iframe)
      resolve('Unknown')
    }
    
    document.body.appendChild(iframe)
  })
}

// Generate channel avatar from channel name
export function generateChannelAvatar(channelName: string): string {
  // Create a colorful avatar based on channel name
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
  ]
  
  const colorIndex = channelName.charCodeAt(0) % colors.length
  const color = colors[colorIndex]
  
  // Create SVG avatar with channel initial
  const initial = channelName.charAt(0).toUpperCase()
  const svg = `
    <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
      <circle cx="20" cy="20" r="20" fill="${color}"/>
      <text x="20" y="25" font-family="Arial, sans-serif" font-size="16" font-weight="bold" text-anchor="middle" fill="white">${initial}</text>
    </svg>
  `
  
  return `data:image/svg+xml;base64,${btoa(svg)}`
}

// Validate YouTube URL
export function isValidYouTubeUrl(url: string): boolean {
  const videoId = extractVideoId(url)
  return videoId !== null && videoId.length > 0
}
