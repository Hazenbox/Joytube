"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import Image from "next/image"

interface BiometricSetupProps {
  deviceType: "ios" | "android" | "other"
  biometricType: "face" | "fingerprint" | "both" | "none"
  onEnroll: () => Promise<{ success: boolean; error?: string }>
  onSkip: () => void
  isAuthenticating: boolean
  demoMode?: boolean
}

export default function BiometricSetup({
  deviceType,
  biometricType,
  onEnroll,
  onSkip,
  isAuthenticating,
  demoMode = false,
}: BiometricSetupProps) {
  const [error, setError] = useState("")
  const [showDemoNotice, setShowDemoNotice] = useState(false)

  const handleEnroll = async () => {
    setError("")
    setShowDemoNotice(false)
    const result = await onEnroll()

    if (result.success && result.error?.includes("Demo mode")) {
      setShowDemoNotice(true)
      setTimeout(() => {
        onSkip()
      }, 2000)
    } else if (!result.success) {
      setError(result.error || "Failed to setup biometric authentication")
    }
  }

  const getBiometricIcon = () => {
    return <Image src="/icons/fingerprint.svg" alt="Biometric" width={32} height={32} className="object-contain" />
  }

  const getBiometricTitle = () => {
    if (deviceType === "ios") {
      return "Enable Face ID"
    }
    if (biometricType === "both") {
      return "Enable Biometric Login"
    }
    if (biometricType === "face") {
      return "Enable Face Unlock"
    }
    return "Enable Fingerprint"
  }

  const getBiometricDescription = () => {
    if (deviceType === "ios") {
      return "Unlock your library with your device's Face ID. No new setup required."
    }
    if (biometricType === "both") {
      return "Unlock your library with your device's existing biometric authentication."
    }
    if (biometricType === "face") {
      return "Unlock your library with your device's face recognition. No new setup required."
    }
    return "Unlock your library with your device's fingerprint. No new setup required."
  }

  const getButtonText = () => {
    if (deviceType === "ios") return "Enable Face ID"
    if (biometricType === "both") return "Enable Biometric"
    if (biometricType === "face") return "Enable Face Unlock"
    return "Enable Fingerprint"
  }

  return (
    <div className="absolute inset-0 bg-background/95 backdrop-blur-sm flex items-center justify-center z-30">
      <div className="bg-card rounded-xl p-5 max-w-sm w-full mx-4 shadow-xl border border-border">
        <div className="text-center mb-5">
          <div className="bg-primary rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg w-12 h-12">
            {getBiometricIcon()}
          </div>
          <h2 className="text-foreground font-bold mb-2 text-base">{getBiometricTitle()}</h2>
          <p className="text-muted-foreground text-xs">{getBiometricDescription()}</p>
        </div>

        {showDemoNotice && (
          <div className="mb-4 p-3 bg-primary/10 border border-primary/20 rounded-lg">
            <p className="text-primary text-xs font-medium">✓ Demo mode enabled for preview</p>
            <p className="text-muted-foreground text-xs mt-1">
              Real biometric authentication will work when deployed to production.
            </p>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-destructive text-xs font-medium">{error}</p>
            {error.includes("not available in this environment") && (
              <p className="text-muted-foreground text-xs mt-2">
                You can still use PIN authentication to secure your library.
              </p>
            )}
          </div>
        )}

        <div className="space-y-2">
          <Button
            onClick={handleEnroll}
            disabled={isAuthenticating}
            className="w-full h-9 text-sm font-semibold bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            {isAuthenticating ? "Setting up..." : getButtonText()}
          </Button>
          <Button
            onClick={onSkip}
            disabled={isAuthenticating}
            variant="ghost"
            className="w-full h-8 text-xs text-muted-foreground hover:text-foreground"
          >
            Skip for now
          </Button>
        </div>
      </div>
    </div>
  )
}
