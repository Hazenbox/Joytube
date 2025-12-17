export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse bg-[#272727] rounded ${className}`} aria-label="Loading..." />
}

export function VideoCardSkeleton() {
  return (
    <div className="bg-[#1a1a1a] rounded-lg p-3">
      <div className="flex gap-3">
        {/* Thumbnail skeleton */}
        <Skeleton className="w-40 h-24 flex-shrink-0" />

        {/* Content skeleton */}
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
    </div>
  )
}

export function VideoGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 px-4 pb-4">
      {Array.from({ length: count }).map((_, i) => (
        <VideoCardSkeleton key={i} />
      ))}
    </div>
  )
}

export function ShortsLoadingSkeleton() {
  return (
    <div className="flex-1 bg-black flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 bg-[#272727] rounded-full flex items-center justify-center mb-4 mx-auto animate-pulse">
          <svg className="w-8 h-8 text-[#d9d9d9] animate-spin" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2a10 10 0 0 1 10 10c0 5.5-4.5 10-10 10S2 17.5 2 12 6.5 2 12 2z" />
          </svg>
        </div>
        <h3 className="text-white text-lg font-medium mb-2">Loading Shorts...</h3>
        <p className="text-[#d9d9d9] text-sm">Please wait while we load your content</p>
      </div>
    </div>
  )
}
