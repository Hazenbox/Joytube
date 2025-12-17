import { Video } from "@/contexts/VideoContext"

interface ShortsCardProps {
  short: Video
}

export default function ShortsCard({ short }: ShortsCardProps) {
  return (
    <div className="space-y-2">
      <div className="relative bg-[#272727] rounded-lg overflow-hidden aspect-[9/16]">
        {short.thumbnail ? (
          <img 
            src={short.thumbnail} 
            alt={short.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              // Fallback to placeholder if thumbnail fails to load
              const target = e.target as HTMLImageElement
              target.style.display = 'none'
              target.nextElementSibling?.classList.remove('hidden')
            }}
          />
        ) : null}
        <div className={`w-full h-full bg-gradient-to-br from-[#272727] to-[#0f0f0f] flex items-center justify-center ${short.thumbnail ? 'hidden' : ''}`}>
          <div className="w-12 h-12 bg-[#ff0000] rounded-full flex items-center justify-center">
            <div className="w-4 h-4 border-l-6 border-l-white border-t-3 border-t-transparent border-b-3 border-b-transparent ml-0.5"></div>
          </div>
        </div>
        
        {/* Duration overlay */}
        <div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded">
          {short.duration || 'Unknown'}
        </div>
      </div>
      <div>
        <h3 className="text-white text-sm font-medium line-clamp-2 mb-1">{short.title || 'Untitled Video'}</h3>
        <p className="text-[#d9d9d9] text-xs">
          {short.channel} • {short.views || 'Unknown views'}
        </p>
      </div>
    </div>
  )
}
