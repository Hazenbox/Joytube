// Performance monitoring utilities

export function measurePerformance(metricName: string, callback: () => void) {
  if (typeof window === "undefined") return

  const startTime = performance.now()
  callback()
  const endTime = performance.now()
  const duration = endTime - startTime

  const nodeEnv = process.env.NODE_ENV
  if (nodeEnv && nodeEnv !== "production") {
    console.log(`[Performance] ${metricName}: ${duration.toFixed(2)}ms`)
  }

  // Report to analytics in production
  if (process.env.NODE_ENV === "production" && "sendBeacon" in navigator) {
    const data = JSON.stringify({
      metric: metricName,
      duration,
      timestamp: Date.now(),
    })

    // You can replace this with your analytics endpoint
    // navigator.sendBeacon('/api/analytics', data)
  }
}

export function reportWebVitals(metric: any) {
  const { name, value, id } = metric
  
  // Log to console in development
  const nodeEnv = process.env.NODE_ENV
  if (nodeEnv && nodeEnv !== "production") {
    console.log(`[Web Vitals] ${name}:`, value)
  }
  
  // Report to analytics in production
  if (process.env.NODE_ENV === "production") {

    // Report to analytics
    if ("sendBeacon" in navigator) {
      const data = JSON.stringify({
        name,
        value,
        id,
        timestamp: Date.now(),
      })

      // You can replace this with your analytics endpoint
      // navigator.sendBeacon('/api/web-vitals', data)
    }
  }
}

// Debounce utility for performance optimization
export function debounce<T extends (...args: any[]) => any>(func: T, wait: number): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null
      func(...args)
    }

    if (timeout) {
      clearTimeout(timeout)
    }
    timeout = setTimeout(later, wait)
  }
}

// Throttle utility for performance optimization
export function throttle<T extends (...args: any[]) => any>(func: T, limit: number): (...args: Parameters<T>) => void {
  let inThrottle = false

  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => {
        inThrottle = false
      }, limit)
    }
  }
}
