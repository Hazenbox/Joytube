/**
 * Performance monitoring utilities
 * Tracks Web Vitals and custom performance metrics
 */

export interface WebVitals {
  name: string
  value: number
  id: string
  delta?: number
  rating?: 'good' | 'needs-improvement' | 'poor'
}

/**
 * Report Web Vitals to console (can be extended to send to analytics)
 */
export function reportWebVitals(metric: WebVitals) {
  const { name, value, rating, delta } = metric

  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.log(`[Web Vitals] ${name}:`, {
      value: value.toFixed(2),
      rating,
      delta: delta?.toFixed(2),
    })
  }

  // TODO: Send to analytics service (e.g., Google Analytics, Vercel Analytics)
  // Example:
  // if (typeof window !== 'undefined' && window.gtag) {
  //   window.gtag('event', name, {
  //     value: Math.round(name === 'CLS' ? value * 1000 : value),
  //     event_label: id,
  //     non_interaction: true,
  //   })
  // }
}

/**
 * Measure component render time
 */
export function measureComponentRender(componentName: string) {
  if (typeof window === 'undefined' || process.env.NODE_ENV !== 'development') {
    return () => {}
  }

  const startTime = performance.now()

  return () => {
    const endTime = performance.now()
    const duration = endTime - startTime
    console.log(`[Performance] ${componentName} rendered in ${duration.toFixed(2)}ms`)
  }
}

/**
 * Measure async operation performance
 */
export async function measureAsyncOperation<T>(
  operationName: string,
  operation: () => Promise<T>
): Promise<T> {
  if (typeof window === 'undefined') {
    return operation()
  }

  const startTime = performance.now()
  try {
    const result = await operation()
    const endTime = performance.now()
    const duration = endTime - startTime

    if (process.env.NODE_ENV === 'development') {
      console.log(`[Performance] ${operationName} completed in ${duration.toFixed(2)}ms`)
    }

    return result
  } catch (error) {
    const endTime = performance.now()
    const duration = endTime - startTime
    console.error(`[Performance] ${operationName} failed after ${duration.toFixed(2)}ms:`, error)
    throw error
  }
}

/**
 * Debounce function to limit how often a function can be called
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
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

/**
 * Throttle function to limit function execution rate
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean

  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

