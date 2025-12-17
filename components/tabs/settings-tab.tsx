"use client"
import { RotateCw, Scan, List } from "lucide-react"
import Image from "next/image"
import { useBiometricAuth } from "@/hooks/use-biometric-auth"

interface SettingsTabProps {
  onRestartTour?: () => void
  onAddToHomescreen?: () => void
  onCheckForUpdates?: () => void
  onResetPin?: () => void
  onShareLibrary?: () => void
  onImportLibrary?: () => void
  onBackupLibrary?: () => void
  onManageLibrary?: () => void // Added manage library callback
}

export default function SettingsTab({
  onRestartTour,
  onAddToHomescreen,
  onCheckForUpdates,
  onResetPin,
  onShareLibrary,
  onImportLibrary,
  onBackupLibrary,
  onManageLibrary, // Added manage library prop
}: SettingsTabProps) {
  const { capabilities, settings, disableBiometric } = useBiometricAuth()

  const handleToggleBiometric = () => {
    if (settings.enabled) {
      if (confirm("Are you sure you want to disable biometric authentication?")) {
        disableBiometric()
      }
    }
  }

  const getBiometricLabel = () => {
    if (capabilities.deviceType === "ios") return "Face ID"
    if (capabilities.type === "face") return "Face Unlock"
    if (capabilities.type === "both") return "Biometric Authentication"
    return "Fingerprint"
  }

  return (
    <div className="flex-1 bg-black overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 bg-black border-b border-[#272727] px-4 py-3 z-10">
        <h1 className="text-white text-xl font-semibold text-left">Settings</h1>
      </div>

      <div className="px-4 py-4 space-y-3">
        {/* App Section */}
        <div className="bg-[#1a1a1a] rounded-xl overflow-hidden border border-[#272727]">
          <button
            onClick={onRestartTour}
            className="w-full flex items-center justify-between hover:bg-[#272727] transition-colors border-b border-[#272727] px-2 py-1.5"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 flex items-center justify-center">
                <Image src="/icons/play.svg" alt="Play" width={18} height={18} className="object-contain" />
              </div>
              <span className="text-white text-sm opacity-90">Show App Tour</span>
            </div>
            <Image src="/icons/chevron.svg" alt="Chevron" width={18} height={18} className="object-contain opacity-40" />
          </button>

          <button
            onClick={onAddToHomescreen}
            className="w-full flex items-center justify-between hover:bg-[#272727] transition-colors border-b border-[#272727] px-2 py-1.5"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 flex items-center justify-center">
                <Image src="/icons/download.svg" alt="Download" width={18} height={18} className="object-contain" />
              </div>
              <span className="text-white text-sm opacity-90">Add to Home Screen</span>
            </div>
            <Image src="/icons/chevron.svg" alt="Chevron" width={18} height={18} className="object-contain opacity-40" />
          </button>

          <button
            onClick={onCheckForUpdates}
            className="w-full flex items-center justify-between hover:bg-[#272727] transition-colors px-2 py-1.5"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 flex items-center justify-center">
                <RotateCw className="w-4.5 h-4.5 text-[#d9d9d9] w-auto" />
              </div>
              <span className="text-white text-sm opacity-90">Check for Updates</span>
            </div>
            <Image src="/icons/chevron.svg" alt="Chevron" width={18} height={18} className="object-contain opacity-40" />
          </button>
        </div>

        {/* Library Section */}
        <div className="bg-[#1a1a1a] rounded-xl overflow-hidden border border-[#272727]">
          <button
            onClick={onManageLibrary}
            className="w-full flex items-center justify-between hover:bg-[#272727] transition-colors border-b border-[#272727] px-2 py-1.5"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 flex items-center justify-center">
                <List className="w-4.5 h-4.5 text-[#d9d9d9]" />
              </div>
              <span className="text-white text-sm opacity-90">Manage Library</span>
            </div>
            <Image src="/icons/chevron.svg" alt="Chevron" width={18} height={18} className="object-contain opacity-40" />
          </button>

          <button
            onClick={onShareLibrary}
            className="w-full flex items-center justify-between hover:bg-[#272727] transition-colors border-b border-[#272727] px-2 py-1.5"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 flex items-center justify-center">
                <Image src="/icons/share.svg" alt="Share" width={18} height={18} className="object-contain" />
              </div>
              <span className="text-white text-sm opacity-90">Share Library</span>
            </div>
            <Image src="/icons/chevron.svg" alt="Chevron" width={18} height={18} className="object-contain opacity-40" />
          </button>

          <button
            onClick={onBackupLibrary}
            className="w-full flex items-center justify-between hover:bg-[#272727] transition-colors border-b border-[#272727] px-2 py-1.5"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 flex items-center justify-center">
                <Image src="/icons/download.svg" alt="Download" width={18} height={18} className="object-contain" />
              </div>
              <span className="text-white text-sm opacity-90">Backup Library</span>
            </div>
            <Image src="/icons/chevron.svg" alt="Chevron" width={18} height={18} className="object-contain opacity-40" />
          </button>

          <button
            onClick={onImportLibrary}
            className="w-full flex items-center justify-between hover:bg-[#272727] transition-colors px-2 py-1.5"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 flex items-center justify-center">
                <Image src="/icons/upload.svg" alt="Upload" width={18} height={18} className="object-contain" />
              </div>
              <span className="text-white text-sm opacity-90">Import Library</span>
            </div>
            <Image src="/icons/chevron.svg" alt="Chevron" width={18} height={18} className="object-contain opacity-40" />
          </button>
        </div>

        {/* Security Section */}
        <div className="bg-[#1a1a1a] rounded-xl overflow-hidden border border-[#272727]">
          {capabilities.isAvailable && (
            <button
              onClick={handleToggleBiometric}
              className="w-full flex items-center justify-between hover:bg-[#272727] transition-colors border-b border-[#272727] px-2 py-1.5"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 flex items-center justify-center">
                  <Image src="/icons/fingerprint.svg" alt="Fingerprint" width={18} height={18} className="object-contain" />
                </div>
                <div className="flex flex-col items-start">
                  <span className="text-white text-sm opacity-90">{getBiometricLabel()}</span>
                  <span className="text-[#666] text-xs">{settings.enabled ? "Enabled" : "Disabled"}</span>
                </div>
              </div>
              <Image src="/icons/chevron.svg" alt="Chevron" width={18} height={18} className="object-contain opacity-40" />
            </button>
          )}

          <button
            onClick={onResetPin}
            className="w-full flex items-center justify-between hover:bg-[#272727] transition-colors px-2 py-1.5"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 flex items-center justify-center">
                <Image src="/icons/lock.svg" alt="Lock" width={18} height={18} className="object-contain" />
              </div>
              <span className="text-white text-sm opacity-90">Reset Library PIN</span>
            </div>
            <Image src="/icons/chevron.svg" alt="Chevron" width={18} height={18} className="object-contain opacity-40" />
          </button>
        </div>

        {/* App Info */}
        <div className="pt-4 text-center">
          <p className="text-[#666] text-xs">JoyTube</p>
          <p className="text-[#666] text-xs mt-1">Version 1.0.0</p>
        </div>
      </div>
    </div>
  )
}
