"use client"

import { useEffect, useState } from "react"
import { X, Download } from "lucide-react"
import Image from "next/image"

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showPrompt, setShowPrompt] = useState(false)
  const [isIOS, setIsIOS] = useState(false)

  useEffect(() => {
    const initPrompt = async () => {
      const { getItemSync } = require("@/lib/idb")
      const tourCompleted = getItemSync("kidstube-tour-completed")
    if (!tourCompleted) {
      return // Don't show PWA prompt until tour is completed
    }

    // Check if running on iOS
    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
    setIsIOS(iOS)

    // Check if already installed
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches
      const isInstalled = getItemSync("pwa-installed") === "true"

    if (isStandalone) {
        // Save to IndexedDB asynchronously
        import("@/lib/idb").then(({ setItem }) => {
          setItem("pwa-installed", "true")
        })
      return
    }

    // Don't show if already dismissed recently
      const dismissedTime = getItemSync("pwa-prompt-dismissed")
    if (dismissedTime) {
      const daysSinceDismissed = (Date.now() - Number.parseInt(dismissedTime)) / (1000 * 60 * 60 * 24)
      if (daysSinceDismissed < 7) return // Don't show again for 7 days
    }

    if (!isInstalled && !isStandalone) {
      const timer = setTimeout(() => {
        setShowPrompt(true)
      }, 3000) // 3 seconds after tour completion

      return () => clearTimeout(timer)
    }
    }

    initPrompt()
  }, [])

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }

    window.addEventListener("beforeinstallprompt", handler)
    return () => window.removeEventListener("beforeinstallprompt", handler)
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt && !isIOS) return

    if (deferredPrompt) {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice

      if (outcome === "accepted") {
        const { setItem } = await import("@/lib/idb")
        await setItem("pwa-installed", "true")
        setShowPrompt(false)
      }
      setDeferredPrompt(null)
    }
  }

  const handleDismiss = () => {
    setShowPrompt(false)
    // Save dismissal to IndexedDB asynchronously
    import("@/lib/idb").then(({ setItem }) => {
      setItem("pwa-prompt-dismissed", Date.now().toString())
    })
  }

  if (!showPrompt) return null

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 z-[100] animate-in fade-in duration-200" onClick={handleDismiss} />

      {/* Bottom Sheet */}
      <div className="fixed bottom-0 left-0 right-0 z-[101] bg-[#1a1a1a] rounded-t-3xl shadow-2xl animate-in slide-in-from-bottom duration-300">
        <div className="p-6 pb-8">
          {/* Close Button */}
          <button
            onClick={handleDismiss}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 transition-colors flex items-center justify-center"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-white" />
          </button>

          {/* Content */}
          <div className="flex items-start gap-4">
            {/* App Icon */}
            <div className="flex-shrink-0">
              <Image
                src="/icons/KidsTube_logo_splash.png"
                alt="JoyTube"
                width={64}
                height={64}
                className="rounded-2xl"
              />
            </div>

            {/* Text Content */}
            <div className="flex-1 pt-1">
              <h3 className="text-white text-lg font-semibold mb-1">Install JoyTube</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                {isIOS
                  ? "Tap the share button and select 'Add to Home Screen' to install JoyTube"
                  : "Add JoyTube to your home screen for quick and easy access"}
              </p>
            </div>
          </div>

          {/* Install Button - Only show for non-iOS or if prompt is available */}
          {!isIOS && deferredPrompt && (
            <button
              onClick={handleInstall}
              className="w-full mt-4 bg-[#ff0000] hover:bg-[#cc0000] text-white font-medium py-3 px-4 rounded-full transition-colors flex items-center justify-center gap-2"
            >
              <Download className="w-5 h-5" />
              Add to Home Screen
            </button>
          )}

          {/* iOS Instructions */}
          {isIOS && (
            <div className="mt-4 p-4 bg-white/5 rounded-xl border border-white/10">
              <p className="text-white text-sm font-medium mb-3">How to Install on iOS:</p>

              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-6 h-6 bg-white/10 rounded-full flex items-center justify-center text-white font-semibold text-xs">
                    1
                  </div>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    Tap the{" "}
                    <span className="inline-flex items-center justify-center w-6 h-6 bg-blue-500 rounded mx-1 text-white text-base">
                      ⎙
                    </span>{" "}
                    Share button at the bottom of Safari
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-6 h-6 bg-white/10 rounded-full flex items-center justify-center text-white font-semibold text-xs">
                    2
                  </div>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    Scroll down and tap <span className="font-semibold text-white">"Add to Home Screen"</span>
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-6 h-6 bg-white/10 rounded-full flex items-center justify-center text-white font-semibold text-xs">
                    3
                  </div>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    Tap <span className="font-semibold text-white">"Add"</span> in the top right corner
                  </p>
                </div>
              </div>

              <div className="mt-3 p-2 bg-blue-500/10 rounded-lg border border-blue-500/20">
                <p className="text-blue-300 text-xs text-center leading-relaxed">
                  JoyTube will appear on your home screen like a native app!
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
