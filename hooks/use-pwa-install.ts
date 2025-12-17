"use client"

import { useEffect, useState } from "react"

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isInstallable, setIsInstallable] = useState(false)
  const [isIOS, setIsIOS] = useState(false)

  useEffect(() => {
    const detectIOS = () => {
      // Check user agent
      const userAgent = navigator.userAgent.toLowerCase()
      const isIOSUserAgent = /iphone|ipad|ipod/.test(userAgent)

      // Check platform
      const platform = (navigator as any).platform || ""
      const isIOSPlatform = /iphone|ipad|ipod/.test(platform.toLowerCase())

      // Check for iOS-specific features
      const isIOSTouch = "ontouchstart" in window && navigator.maxTouchPoints > 1

      // Check vendor
      const vendor = navigator.vendor || ""
      const isAppleVendor = /apple/i.test(vendor)

      // Combine checks - if any iOS indicator is true and it's an Apple device
      const iOS = isIOSUserAgent || isIOSPlatform || (isIOSTouch && isAppleVendor)

      console.log("[v0] iOS Detection:", {
        userAgent: isIOSUserAgent,
        platform: isIOSPlatform,
        touch: isIOSTouch,
        vendor: isAppleVendor,
        result: iOS,
      })

      return iOS
    }

    const iOS = detectIOS()
    setIsIOS(iOS)

    // Check if already installed
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches

    if (isStandalone) {
      setIsInstallable(false)
      return
    }

    // For iOS, always show as installable if not standalone
    if (iOS) {
      setIsInstallable(true)
    }
  }, [])

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      const promptEvent = e as BeforeInstallPromptEvent
      setDeferredPrompt(promptEvent)
      setIsInstallable(true)
    }

    window.addEventListener("beforeinstallprompt", handler)
    return () => window.removeEventListener("beforeinstallprompt", handler)
  }, [])

  const install = async () => {
    if (!deferredPrompt && !isIOS) return false

    if (deferredPrompt) {
      await deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice

      if (outcome === "accepted") {
        setIsInstallable(false)
        setDeferredPrompt(null)
        return true
      }
      return false
    }

    return false
  }

  return { install, isInstallable, isIOS }
}
