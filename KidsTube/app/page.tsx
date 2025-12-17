"use client"

import { useState, useEffect } from "react"
import dynamic from "next/dynamic"
import Image from "next/image"
import BottomNavigation from "@/components/bottom-navigation"
import { useVideos } from "@/contexts/VideoContext"
// import type { BeforeInstallPromptEvent } from "@/types"
type BeforeInstallPromptEvent = any

const HomeTab = dynamic(() => import("@/components/tabs/home-tab"), {
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-foreground"></div>
    </div>
  ),
})
const ShortsTab = dynamic(() => import("@/components/tabs/shorts-tab"), {
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-foreground"></div>
    </div>
  ),
})
const LibraryTab = dynamic(() => import("@/components/tabs/library-tab"), {
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-foreground"></div>
    </div>
  ),
})

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("home")
  const [isShuffling, setIsShuffling] = useState(false)
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState("")
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [canInstall, setCanInstall] = useState(false)
  const { shuffleAllContent } = useVideos()

  // PWA Installation Event Handler
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setCanInstall(true)
    }

    const handleAppInstalled = () => {
      setCanInstall(false)
      setDeferredPrompt(null)
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
    window.addEventListener("appinstalled", handleAppInstalled)

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
      window.removeEventListener("appinstalled", handleAppInstalled)
    }
  }, [])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element
      if (!target.closest(".user-menu-container")) {
        setShowUserMenu(false)
      }
    }

    if (showUserMenu) {
      document.addEventListener("mousedown", handleClickOutside)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [showUserMenu])

  const handleTabChange = (tab: string) => {
    setActiveTab(tab)
  }

  const handleShuffle = async () => {
    setIsShuffling(true)

    try {
      shuffleAllContent()
      setShowToast(true)
      setToastMessage("Videos shuffled successfully!")
      setTimeout(() => setShowToast(false), 3000)
    } catch (error) {
      console.error("Error shuffling content:", error)
      setShowToast(true)
      setToastMessage("Error shuffling videos.")
      setTimeout(() => setShowToast(false), 3000)
    } finally {
      setIsShuffling(false)
    }
  }

  const handleResetPin = () => {
    localStorage.removeItem("kidstube-pin-settings")
    localStorage.removeItem("kidstube-library-unlocked")
    setShowUserMenu(false)

    setShowToast(true)
    setToastMessage("PIN reset successfully.")
    setTimeout(() => setShowToast(false), 3000)
  }

  const handleAddToHomescreen = async () => {
    if (deferredPrompt && canInstall) {
      try {
        await deferredPrompt.prompt()
        const { outcome } = await deferredPrompt.userChoice

        if (outcome === "accepted") {
          setToastMessage("App installation started! Check your homescreen.")
        } else {
          setToastMessage("Installation cancelled by user.")
        }

        setDeferredPrompt(null)
        setCanInstall(false)
      } catch (error) {
        console.error("Error during PWA installation:", error)
        setToastMessage("Installation failed. Please try again.")
      }
    } else if (canInstall) {
      setToastMessage("Installation prompt ready. Please refresh the page.")
    } else {
      setToastMessage("App is already installed or installation not supported.")
    }

    setShowUserMenu(false)
    setShowToast(true)
    setTimeout(() => setShowToast(false), 4000)
  }

  const renderActiveTab = () => {
    switch (activeTab) {
      case "home":
        return <HomeTab />
      case "shorts":
        return <ShortsTab />
      case "library":
        return <LibraryTab />
      default:
        return <HomeTab />
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header - Sticky */}
      <div className="sticky top-0 z-50 bg-background border-b border-border">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <Image
              src="/icons/KidsTube_logo_dark_mode.png"
              alt="KidsTube"
              width={90}
              height={20}
              className="object-contain"
              priority
            />
          </div>
          <div className="flex items-center gap-0">
            <button
              className="p-2 text-muted-foreground hover:text-foreground transition-colors"
              title="Search"
              aria-label="Search videos"
            >
              <img src="/icons/Search.svg" alt="" className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              onClick={handleShuffle}
              disabled={isShuffling}
              className="p-2 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Shuffle Videos"
              aria-label="Shuffle all videos"
            >
              {isShuffling ? (
                <div
                  className="w-5 h-5 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent"
                  aria-label="Shuffling"
                ></div>
              ) : (
                <img src="/icons/shuffle.svg" alt="" className="w-5 h-5" aria-hidden="true" />
              )}
            </button>

            {/* User Menu */}
            <div className="relative user-menu-container">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                title="User Menu"
                aria-label="Open user menu"
                aria-expanded={showUserMenu}
              >
                <img src="/icons/user.svg" alt="" className="w-5 h-5" aria-hidden="true" />
              </button>

              {/* Flyout Menu */}
              {showUserMenu && (
                <div
                  className="absolute right-0 top-full mt-1 bg-card border border-border rounded-lg shadow-lg z-50 min-w-48"
                  role="menu"
                  aria-label="User menu options"
                >
                  <div className="py-2">
                    <button
                      onClick={handleResetPin}
                      className="w-full px-4 py-3 text-left text-foreground hover:bg-secondary transition-colors"
                      role="menuitem"
                    >
                      <span className="text-sm">Reset PIN for Library</span>
                    </button>
                    <button
                      onClick={handleAddToHomescreen}
                      disabled={!canInstall}
                      className={`w-full px-4 py-3 text-left transition-colors ${
                        canInstall ? "text-foreground hover:bg-secondary" : "text-muted-foreground cursor-not-allowed"
                      }`}
                      title={canInstall ? "Add KidsTube to your homescreen" : "App already installed or not supported"}
                      role="menuitem"
                      aria-disabled={!canInstall}
                    >
                      <span className="text-sm">{canInstall ? "Add App to Homescreen" : "Already Installed"}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <main className="flex-1 pb-16 overflow-hidden">{renderActiveTab()}</main>

      <BottomNavigation activeTab={activeTab} onTabChange={handleTabChange} />

      {/* Toast Message */}
      {showToast && (
        <div
          className="fixed bottom-20 left-1/2 transform -translate-x-1/2 bg-card border border-border rounded-lg p-4 shadow-lg z-50 max-w-sm"
          role="alert"
          aria-live="polite"
        >
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 bg-chart-5 rounded-full flex items-center justify-center">
              <svg className="w-3 h-3 text-foreground" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
              </svg>
            </div>
            <span className="text-foreground text-sm">{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  )
}
