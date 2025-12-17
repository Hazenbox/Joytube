"use client"

import { ConvexProvider, ConvexReactClient } from "convex/react"
import { ReactNode, useMemo, useState, useEffect } from "react"

// Singleton pattern for Convex client
let convexClient: ConvexReactClient | null = null

function getConvexClient(): ConvexReactClient | null {
  // Only create client on client-side
  if (typeof window === "undefined") {
    return null
  }

  if (convexClient) {
    return convexClient
  }

  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL
  
  if (!convexUrl || convexUrl.trim() === "") {
    if (process.env.NODE_ENV === "development") {
      console.warn("NEXT_PUBLIC_CONVEX_URL is not set. Convex features will not work.")
    }
    return null
  }

  try {
    convexClient = new ConvexReactClient(convexUrl)
    return convexClient
  } catch (error) {
    console.error("Failed to initialize Convex client:", error)
    return null
  }
}

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  const [client, setClient] = useState<ConvexReactClient | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const convex = getConvexClient()
    setClient(convex)
  }, [])

  // During SSR or before mount, return children without provider
  if (!mounted || !client) {
    return <>{children}</>
  }

  return <ConvexProvider client={client}>{children}</ConvexProvider>
}

