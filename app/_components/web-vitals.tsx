"use client"

import { useEffect } from "react"
import { reportWebVitals } from "@/lib/performance"

/**
 * Web Vitals component
 * Reports Core Web Vitals metrics
 * 
 * Note: Requires 'web-vitals' package to be installed for full functionality
 * Install with: pnpm add web-vitals
 */
export function WebVitals() {
  useEffect(() => {
    if (typeof window === "undefined") return

    // Only load web-vitals in production or when explicitly enabled
    if (process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_ENABLE_WEB_VITALS === "true") {
      // Use dynamic import with error handling
      import("web-vitals")
        .then(({ onCLS, onFCP, onLCP, onTTFB, onINP }) => {
          onCLS(reportWebVitals)
          onFCP(reportWebVitals)
          onLCP(reportWebVitals)
          onTTFB(reportWebVitals)
          onINP(reportWebVitals)
        })
        .catch((error) => {
          // web-vitals package not available, skip silently
          const nodeEnv = process.env.NODE_ENV
          if (nodeEnv && nodeEnv !== "production") {
            console.log("[WebVitals] Could not load web-vitals:", error.message)
          }
        })
    }
  }, [])

  return null
}

