"use client"

import { useState, useEffect, lazy, Suspense } from "react"
import Image from "next/image"
import { useVideos, type Video, type Channel } from "@/contexts/VideoContext"
import { extractVideoId } from "@/utils/youtube-api"

const HomeTab = lazy(() => import("@/components/tabs/home-tab"))
const SubscriptionsTab = lazy(() => import("@/components/tabs/subscriptions-tab"))
const LibraryTab = lazy(() => import("@/components/tabs/library-tab"))
const SettingsTab = lazy(() => import("@/components/tabs/settings-tab"))
const ManageLibraryTab = lazy(() => import("@/components/tabs/manage-library-tab"))
const BottomNavigation = lazy(() => import("@/components/bottom-navigation"))
const ProductTour = lazy(() => import("@/components/product-tour"))
const LibraryShareExport = lazy(() => import("@/components/library-share-export"))
const LibraryShareImport = lazy(() => import("@/components/library-share-import"))

function TabLoader() {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-[#BB2619] border-t-transparent rounded-full animate-spin"></div>
    </div>
  )
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("home")
  const [isShuffling, setIsShuffling] = useState(false)
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState("")
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [canInstall, setCanInstall] = useState(false)
  const [showTour, setShowTour] = useState(false)
  const [isLibraryUnlocked, setIsLibraryUnlocked] = useState(false)
  const [showShareModal, setShowShareModal] = useState(false)
  const [showImportModal, setShowImportModal] = useState(false)

  const { shuffleAllContent, videos, channels, addVideo, addChannel } = useVideos()

  useEffect(() => {
    const loadTourState = async () => {
      const { getItem, migrateFromLocalStorage } = await import("@/lib/idb")
      await migrateFromLocalStorage(["kidstube-tour-completed"])
      
      const hasSeenTour = await getItem("kidstube-tour-completed")
    if (!hasSeenTour) {
      setTimeout(() => setShowTour(true), 500)
    }
    }
    loadTourState()
  }, [])

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
        // Silent fail in preview environment
      })
    }
  }, [])

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e)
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

  const handleTabChange = (tab: string) => {
    setActiveTab(tab)
  }

  const handleShuffle = async () => {
    setIsShuffling(true)

    try {
      await new Promise((resolve) => setTimeout(resolve, 600))

      await shuffleAllContent()

      setShowToast(true)
      setToastMessage("Videos shuffled successfully!")

      setTimeout(() => setShowToast(false), 3000)
    } catch (error) {
      setShowToast(true)
      setToastMessage("Error shuffling videos.")
      setTimeout(() => setShowToast(false), 3000)
    } finally {
      setIsShuffling(false)
    }
  }

  const handleResetPin = async () => {
    const { removeItem } = await import("@/lib/idb")
    await removeItem("kidstube-pin-settings")
    await removeItem("kidstube-library-unlocked")

    setShowToast(true)
    setToastMessage("PIN reset successfully.")
    setTimeout(() => setShowToast(false), 3000)
  }

  const handleAddToHomescreen = async () => {
    const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream

    if (isIOSDevice) {
      alert(
        "To add JoyTube to your Home Screen:\n\n" +
          "1. Tap the Share button (square with arrow pointing up) at the bottom of Safari\n" +
          "2. Scroll down and tap 'Add to Home Screen'\n" +
          "3. Tap 'Add' in the top right corner\n\n" +
          "JoyTube will then appear on your home screen like a native app!",
      )
      return
    }

    if (deferredPrompt && canInstall) {
      try {
        deferredPrompt.prompt()

        const { outcome } = await deferredPrompt.userChoice

        if (outcome === "accepted") {
          setToastMessage("App installation started! Check your homescreen.")
        } else {
          setToastMessage("Installation cancelled by user.")
        }

        setDeferredPrompt(null)
        setCanInstall(false)
      } catch (error) {
        setToastMessage("Installation failed. Please try again.")
      }
    } else if (canInstall) {
      setToastMessage("Installation prompt ready. Please refresh the page.")
    } else {
      setToastMessage("App is already installed or installation not supported.")
    }

    setShowToast(true)
    setTimeout(() => setShowToast(false), 4000)
  }

  const handleTourClose = async () => {
    setShowTour(false)
    const { setItem } = await import("@/lib/idb")
    await setItem("kidstube-tour-completed", "true")
  }

  const handleRestartTour = () => {
    setActiveTab("home")
    setTimeout(() => {
      setShowTour(true)
    }, 100)
  }

  const handleCheckForUpdates = async () => {
    setShowToast(true)
    setToastMessage("Checking for updates...")

    try {
      // Unregister all service workers
      if ("serviceWorker" in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations()
        for (const registration of registrations) {
          await registration.unregister()
        }
      }

      // Clear all caches
      if ("caches" in window) {
        const cacheNames = await caches.keys()
        await Promise.all(cacheNames.map((cacheName) => caches.delete(cacheName)))
      }

      // Show success message and reload
      setToastMessage("Update complete! Reloading app...")
      setTimeout(() => {
        window.location.reload()
      }, 1500)
    } catch (error) {
      setToastMessage("Update failed. Please try again.")
      setTimeout(() => setShowToast(false), 3000)
    }
  }

  const handleShareLibrary = () => {
    setShowShareModal(true)
  }

  const handleImportLibrary = () => {
    setShowImportModal(true)
  }

  const handleBulkImport = async (
    importVideos: Omit<Video, "id" | "addedAt">[],
    importChannels: Omit<Channel, "id" | "addedAt">[],
  ) => {
    try {
      // Import channels first
      for (const channel of importChannels) {
        await addChannel(channel)
      }

      // Import videos
      for (const video of importVideos) {
        await addVideo(video)
      }

      setShowToast(true)
      setToastMessage(`Successfully imported ${importVideos.length} videos and ${importChannels.length} channels`)
      setTimeout(() => setShowToast(false), 3000)
    } catch (error) {
      console.error("Import error:", error)
      setShowToast(true)
      setToastMessage("Error importing library. Please try again.")
      setTimeout(() => setShowToast(false), 3000)
    }
  }

  const handleBackupLibrary = () => {
    try {
      const libraryData = {
        version: "1.0",
        exportDate: new Date().toISOString(),
        videos: videos.map((v) => ({
          videoId: extractVideoId(v.link) || v.id,
          title: v.title,
          thumbnail: v.thumbnail,
          channelTitle: v.channel,
          type: v.contentType,
        })),
        channels: channels.map((c) => ({
          channelId: c.id,
          title: c.name,
          thumbnail: c.avatar,
        })),
      }

      const jsonString = JSON.stringify(libraryData, null, 2)
      const blob = new Blob([jsonString], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `joytube-backup-${new Date().toISOString().split("T")[0]}.json`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      setShowToast(true)
      setToastMessage("Library backup downloaded successfully!")
      setTimeout(() => setShowToast(false), 3000)
    } catch (error) {
      console.error("Backup error:", error)
      setShowToast(true)
      setToastMessage("Error creating backup. Please try again.")
      setTimeout(() => setShowToast(false), 3000)
    }
  }

  const handleManageLibrary = () => {
    setActiveTab("manage-library")
  }

  const handleBackFromManageLibrary = () => {
    setActiveTab("settings")
  }

  const renderActiveTab = () => {
    switch (activeTab) {
      case "home":
        return <HomeTab />
      case "subscriptions":
        return <SubscriptionsTab />
      case "library":
        return <LibraryTab onUnlockStateChange={setIsLibraryUnlocked} />
      case "settings":
        return (
          <SettingsTab
            onRestartTour={handleRestartTour}
            onAddToHomescreen={handleAddToHomescreen}
            onCheckForUpdates={handleCheckForUpdates}
            onResetPin={handleResetPin}
            onShareLibrary={handleShareLibrary}
            onBackupLibrary={handleBackupLibrary}
            onImportLibrary={handleImportLibrary}
            onManageLibrary={handleManageLibrary}
          />
        )
      case "manage-library":
        return <ManageLibraryTab onBack={handleBackFromManageLibrary} />
      default:
        return <HomeTab />
    }
  }

  return (
    <div className="flex flex-col h-screen bg-black text-white">
      <Suspense fallback={null}>{showTour && <ProductTour isOpen={showTour} onCloseAction={handleTourClose} />}</Suspense>

      {isShuffling && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-[#272727] border-t-[#BB2619] rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <img src="/icons/shuffle.svg" alt="Shuffle" className="w-6 h-6 opacity-50" />
              </div>
            </div>
            <p className="text-white text-sm font-medium">Shuffling videos...</p>
          </div>
        </div>
      )}

      {activeTab !== "settings" &&
        activeTab !== "manage-library" &&
        !(activeTab === "library" && !isLibraryUnlocked) && (
          <div className="sticky top-0 z-50 bg-black border-b border-[#272727]">
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-2">
                <Image
                  src="/icons/KidsTube_logo_dark_mode.png"
                  alt="JoyTube"
                  width={120}
                  height={24}
                  className="object-contain"
                />
              </div>
              <div className="flex items-center gap-0">
                <button
                  onClick={handleShuffle}
                  disabled={isShuffling}
                  className="p-2 text-[#d9d9d9] hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Shuffle Videos"
                >
                  {isShuffling ? (
                    <div className="w-5 h-5 animate-spin rounded-full border-2 border-[#d9d9d9] border-t-transparent"></div>
                  ) : (
                    <img src="/icons/shuffle.svg" alt="Shuffle" className="w-6 h-6" />
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

      <main className="flex flex-col flex-1 overflow-hidden pb-16">
        <Suspense fallback={<TabLoader />}>{renderActiveTab()}</Suspense>
      </main>

      {activeTab !== "manage-library" && (
        <Suspense fallback={null}>
          <BottomNavigation activeTab={activeTab} onTabChange={handleTabChange} />
        </Suspense>
      )}

      {showToast && (
        <div className="fixed bottom-20 left-1/2 transform -translate-x-1/2 bg-[#1a1a1a] border border-[#3a3a3a] rounded-lg p-4 shadow-lg z-50 max-w-sm">
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 bg-[#BB2619] rounded-full flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
              </svg>
            </div>
            <span className="text-white text-sm">{toastMessage}</span>
          </div>
        </div>
      )}

      <Suspense fallback={null}>
        {showShareModal && (
          <LibraryShareExport videos={videos} channels={channels} onClose={() => setShowShareModal(false)} />
        )}
      </Suspense>

      <Suspense fallback={null}>
        {showImportModal && (
          <LibraryShareImport
            existingVideos={videos}
            existingChannels={channels}
            onImport={handleBulkImport}
            onClose={() => setShowImportModal(false)}
          />
        )}
      </Suspense>
    </div>
  )
}
