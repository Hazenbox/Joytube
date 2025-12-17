"use client"

import type React from "react"

import { useState, useEffect, useCallback, useMemo } from "react"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { useBiometricAuth } from "@/hooks/use-biometric-auth"
import BiometricSetup from "@/components/biometric-setup"

interface PinUnlockProps {
  onUnlock: () => void
  isVisible: boolean
}

interface PinSettings {
  customPin: string
  useCustomPin: boolean
  showPin: boolean
  autoLock: boolean
  lockTimeout: number // in minutes
}

export default function PinUnlock({ onUnlock, isVisible }: PinUnlockProps) {
  const STORAGE_KEY = "kidstube-pin-settings"
  const UNLOCK_KEY = "kidstube-library-unlocked"
  const AUTH_METHOD_KEY = "kidstube-auth-method"

  // Initialize state from IndexedDB (with localStorage fallback for sync access)
  const getInitialState = () => {
    if (typeof window === "undefined") {
      return {
        showPinSetup: false,
        showAuthChoice: true,
        authMethod: null as "pin" | "biometric" | null,
        settings: {
          customPin: "",
          useCustomPin: false,
          showPin: false,
          autoLock: true,
          lockTimeout: 30,
        },
      }
    }

    // Use sync fallback for initial state (will be updated async from IndexedDB)
    const { getItemSync } = require("@/lib/idb")
    const savedSettings = getItemSync(STORAGE_KEY)
    const savedAuthMethod = getItemSync(AUTH_METHOD_KEY) as "pin" | "biometric" | null

    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings)
        const pinValue = String(parsed.customPin || "").trim()
        const hasValidPin = pinValue.length === 4 && /^\d{4}$/.test(pinValue)

        if (savedAuthMethod === "pin" && hasValidPin) {
          return {
            showPinSetup: false,
            showAuthChoice: false,
            authMethod: "pin" as const,
            settings: {
              ...parsed,
              customPin: pinValue,
              useCustomPin: hasValidPin ? true : parsed.useCustomPin,
            },
          }
        } else if (savedAuthMethod === "biometric") {
          return {
            showPinSetup: false,
            showAuthChoice: false,
            authMethod: "biometric" as const,
            settings: parsed,
          }
        } else if (hasValidPin) {
          return {
            showPinSetup: false,
            showAuthChoice: false,
            authMethod: "pin" as const,
            settings: {
              ...parsed,
              customPin: pinValue,
              useCustomPin: true,
            },
          }
        }
      } catch (error) {
        console.error("[PinUnlock] Error parsing initial settings:", error)
      }
    }

    return {
      showPinSetup: false,
      showAuthChoice: true,
      authMethod: null as "pin" | "biometric" | null,
      settings: {
        customPin: "",
        useCustomPin: false,
        showPin: false,
        autoLock: true,
        lockTimeout: 30,
      },
    }
  }

  const initialState = getInitialState()
  const [pin, setPin] = useState("")
  const [error, setError] = useState("")
  const [showPinSetup, setShowPinSetup] = useState(initialState.showPinSetup)
  const [setupPin, setSetupPin] = useState("")
  const [confirmPin, setConfirmPin] = useState("")
  const [showAuthChoice, setShowAuthChoice] = useState(initialState.showAuthChoice)
  const [authMethod, setAuthMethod] = useState<"pin" | "biometric" | null>(initialState.authMethod)
  const [settings, setSettings] = useState<PinSettings>(initialState.settings)

  // Sync settings from IndexedDB on mount (handles updates from other tabs/windows)
  useEffect(() => {
    const loadSettings = async () => {
      const { getItem, migrateFromLocalStorage, setItem } = await import("@/lib/idb")
      
      // Migrate from localStorage on first load
      await migrateFromLocalStorage([STORAGE_KEY, AUTH_METHOD_KEY])

      const savedSettings = await getItem(STORAGE_KEY)
      const savedAuthMethod = (await getItem(AUTH_METHOD_KEY)) as "pin" | "biometric" | null

      if (savedSettings) {
        try {
          const parsed = JSON.parse(savedSettings)

        // Check if PIN is already set and valid
          const pinValue = String(parsed.customPin || "").trim()
          const hasValidPin = pinValue.length === 4 && /^\d{4}$/.test(pinValue)
          
          // Update settings if needed
          if (hasValidPin) {
            if (!parsed.useCustomPin) {
              parsed.useCustomPin = true
            }
            parsed.customPin = pinValue
          }
          setSettings(parsed)

          // Update auth method and UI state
        if (savedAuthMethod) {
          setAuthMethod(savedAuthMethod)
            if (savedAuthMethod === "biometric") {
            setShowPinSetup(false)
            setShowAuthChoice(false)
          } else if (savedAuthMethod === "pin") {
            if (!hasValidPin) {
              setShowPinSetup(true)
              setShowAuthChoice(false)
            } else {
              setShowPinSetup(false)
              setShowAuthChoice(false)
            }
          }
        } else {
          if (hasValidPin) {
            setAuthMethod("pin")
              await setItem(AUTH_METHOD_KEY, "pin")
            setShowPinSetup(false)
            setShowAuthChoice(false)
          } else {
            setShowAuthChoice(true)
            setShowPinSetup(false)
          }
        }
      } catch (error) {
          console.error("[PinUnlock] Error loading PIN settings:", error)
          setShowAuthChoice(true)
          setShowPinSetup(false)
        }
      } else {
        setShowAuthChoice(true)
        setShowPinSetup(false)
      }
    }

    loadSettings()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const saveSettings = async () => {
      const { setItem } = await import("@/lib/idb")
      await setItem(STORAGE_KEY, JSON.stringify(settings))
    }
    saveSettings()
  }, [settings])

  useEffect(() => {
    if (!settings.autoLock || !isVisible) return

    const timeout = setTimeout(
      () => {
        window.location.reload()
      },
      settings.lockTimeout * 60 * 1000,
    )

    return () => clearTimeout(timeout)
  }, [settings.autoLock, settings.lockTimeout, isVisible])

  const currentPin = useMemo(() => {
    // Check if PIN exists regardless of useCustomPin flag
    return settings.customPin && settings.customPin.length === 4 ? settings.customPin : null
  }, [settings.customPin])

  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
    }
  }, [])

  const addDigit = useCallback(
    (digit: string) => {
      if (pin.length < 4) {
        const newPin = pin + digit
        setPin(newPin)
        setError("")

        if (newPin.length === 4) {
          setTimeout(() => {
            if (newPin === currentPin) {
              setError("")
              setPin("")
              onUnlock()
            } else {
              setError(`Incorrect PIN.`)
              setPin("")
            }
          }, 300)
        }
      }
    },
    [pin, currentPin, onUnlock],
  )

  const removeDigit = useCallback(() => {
    setPin(pin.slice(0, -1))
  }, [pin])

  const clearPin = useCallback(() => {
    setPin("")
    setError("")
  }, [])

  const updateSettings = useCallback((newSettings: Partial<PinSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }))
  }, [])

  const resetToDefault = useCallback(() => {
    setSettings({
      customPin: "",
      useCustomPin: false,
      showPin: false,
      autoLock: true,
      lockTimeout: 30,
    })
    setError("")
    setShowPinSetup(true)
  }, [])

  const handlePinSetup = useCallback(async () => {
    if (setupPin.length !== 4) {
      setError("PIN must be exactly 4 digits")
      return
    }

    if (setupPin !== confirmPin) {
      setError("PINs do not match")
      return
    }

    const newSettings = {
      customPin: setupPin,
      useCustomPin: true,
    }
    
    // Update state
    updateSettings(newSettings)
    
    // Save to IndexedDB immediately to ensure persistence
    const { getItem, setItem } = await import("@/lib/idb")
    const currentSettingsStr = await getItem(STORAGE_KEY)
    const currentSettings = currentSettingsStr ? JSON.parse(currentSettingsStr) : {}
    const updatedSettings = { ...currentSettings, ...newSettings }
    await setItem(STORAGE_KEY, JSON.stringify(updatedSettings))

    await setItem(AUTH_METHOD_KEY, "pin")
    setAuthMethod("pin")

    setShowPinSetup(false)
    setSetupPin("")
    setConfirmPin("")
    setError("")

    onUnlock()
  }, [setupPin, confirmPin, updateSettings, onUnlock])

  const {
    capabilities: biometricCapabilities,
    settings: biometricSettings,
    isAuthenticating: isBiometricAuthenticating,
    enrollBiometric,
    authenticate: authenticateBiometric,
  } = useBiometricAuth()

  const [showBiometricSetup, setShowBiometricSetup] = useState(false)
  const [biometricError, setBiometricError] = useState("")

  useEffect(() => {
    if (isVisible && authMethod === "biometric" && biometricSettings.configured && !showBiometricSetup) {
      handleBiometricAuth()
    }
  }, [isVisible, authMethod, biometricSettings.configured])

  const handleBiometricAuth = async () => {
    setBiometricError("")

    if (!biometricSettings.configured) {
      setShowBiometricSetup(true)
      return
    }

    const result = await authenticateBiometric()
    if (result.success) {
      onUnlock()
    } else {
      if (authMethod === "biometric") {
        setBiometricError(result.error || "Authentication failed. Tap below to use PIN instead.")
      } else {
        setBiometricError(result.error || "Authentication failed")
      }
    }
  }

  const handleBiometricEnroll = async () => {
    const result = await enrollBiometric()
    if (result.success) {
      const { setItem } = await import("@/lib/idb")
      await setItem(AUTH_METHOD_KEY, "biometric")
      setAuthMethod("biometric")
      setShowBiometricSetup(false)
      onUnlock()
    }
    return result
  }

  const handleAuthMethodChoice = (method: "pin" | "biometric") => {
    setAuthMethod(method)
    setShowAuthChoice(false)

    if (method === "pin") {
      setShowPinSetup(true)
    } else {
      setShowBiometricSetup(true)
    }
  }

  if (!isVisible) return null

  if (showBiometricSetup) {
    return (
      <BiometricSetup
        deviceType={biometricCapabilities.deviceType}
        biometricType={biometricCapabilities.type}
        onEnroll={handleBiometricEnroll}
        onSkip={() => {
          setShowBiometricSetup(false)
          if (!authMethod) {
            setShowPinSetup(true)
          }
        }}
        isAuthenticating={isBiometricAuthenticating}
        demoMode={biometricCapabilities.demoMode}
      />
    )
  }

  if (showAuthChoice) {
    return (
      <div className="absolute inset-0 bg-background/95 backdrop-blur-sm flex items-center justify-center z-30">
        <div className="bg-card rounded-xl p-6 max-w-sm w-full mx-4 shadow-xl border border-border">
          <div className="text-center mb-6">
            <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Image src="/icons/lock.svg" alt="Lock" width={20} height={20} className="object-contain" />
            </div>
            <h2 className="text-foreground text-base font-bold mb-1">Secure Your Library</h2>
            <p className="text-muted-foreground text-xs">Choose how you want to unlock your library</p>
          </div>

          <div className="space-y-3">
            {biometricCapabilities.isAvailable && (
              <button
                onClick={() => handleAuthMethodChoice("biometric")}
                className="w-full p-4 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full transition-all duration-200 hover:scale-105 flex items-center gap-3"
              >
                <Image src="/icons/fingerprint.svg" alt="Biometric" width={20} height={20} className="object-contain" />
                <div className="text-left flex-1">
                  <div className="font-semibold text-sm">
                    Use{" "}
                    {biometricCapabilities.deviceType === "ios"
                      ? "Face ID"
                      : biometricCapabilities.type === "face"
                        ? "Face Unlock"
                        : biometricCapabilities.type === "both"
                          ? "Biometric"
                          : "Fingerprint"}
                  </div>
                  <div className="text-xs opacity-90">Quick and secure with your device</div>
                </div>
              </button>
            )}

            <button
              onClick={() => handleAuthMethodChoice("pin")}
              className="w-full p-4 bg-muted hover:bg-muted/80 text-foreground rounded-full transition-all duration-200 hover:scale-105 flex items-center gap-3"
            >
              <Image src="/icons/lock.svg" alt="Lock" width={20} height={20} className="object-contain" />
              <div className="text-left flex-1">
                <div className="font-semibold text-sm">Use 4-Digit PIN</div>
                <div className="text-xs text-muted-foreground">Simple and reliable</div>
              </div>
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (showPinSetup) {
    return (
      <div className="absolute inset-0 bg-background/95 backdrop-blur-sm flex items-center justify-center z-30">
        <div className="bg-card rounded-xl p-6 max-w-sm w-full mx-4 shadow-xl border border-border">
          <div className="text-center mb-6">
            <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Image src="/icons/lock.svg" alt="Lock" width={20} height={20} className="object-contain" />
            </div>
            <h2 className="text-foreground text-base font-bold mb-1">Setup Library PIN</h2>
            <p className="text-muted-foreground text-xs">Create a 4-digit PIN to secure your library</p>
          </div>

          <div className="space-y-3 mb-5">
            <div>
              <label className="text-foreground text-xs font-medium mb-1.5 block">Enter PIN</label>
              <input
                type="password"
                maxLength={4}
                value={setupPin}
                onChange={(e) => setSetupPin(e.target.value.replace(/\D/g, ""))}
                className="w-full bg-muted border border-border text-foreground px-3 py-2 rounded-md text-center font-mono text-base focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="1234"
              />
            </div>

            <div>
              <label className="text-foreground text-xs font-medium mb-1.5 block">Confirm PIN</label>
              <input
                type="password"
                maxLength={4}
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))}
                className="w-full bg-muted border border-border text-foreground px-3 py-2 rounded-md text-center font-mono text-base focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="1234"
              />
            </div>
          </div>

          {error && (
            <div className="mb-4 p-2.5 bg-destructive/10 border border-destructive/20 rounded-lg">
              <p className="text-destructive text-xs font-medium">{error}</p>
            </div>
          )}

          <Button
            onClick={handlePinSetup}
            disabled={setupPin.length !== 4 || confirmPin.length !== 4}
            className="w-full h-10 text-sm font-bold bg-primary hover:bg-primary/90 text-primary-foreground border-0 transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
          >
            Set PIN & Unlock
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="absolute inset-0 bg-background/95 backdrop-blur-sm flex items-center justify-center z-30">
      <div className="bg-card rounded-xl p-6 max-w-sm w-full mx-4 shadow-xl border border-border">
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Image src="/icons/lock.svg" alt="Lock" width={20} height={20} className="object-contain" />
          </div>
          <h2 className="text-foreground text-base font-bold mb-1">Library Locked</h2>
          <p className="text-muted-foreground text-xs">
            {authMethod === "biometric"
              ? `Use ${biometricCapabilities.deviceType === "ios" ? "Face ID" : "biometric"} to unlock`
              : "Enter your 4-digit PIN to unlock"}
          </p>
        </div>

        {authMethod === "pin" || biometricError ? (
          <>
            <div className="flex justify-center mb-6">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="mx-2">
                  {index < pin.length ? (
                    <div className="w-5 h-5 transition-all duration-200 scale-110">
                      {index === 0 ? (
                        <img src="/icons/kid_star.svg" alt="Star" className="w-full h-full" />
                      ) : index === 1 ? (
                        <img src="/icons/circle.svg" alt="Circle" className="w-full h-full" />
                      ) : index === 2 ? (
                        <img src="/icons/change.svg" alt="Triangle" className="w-full h-full" />
                      ) : (
                        <img src="/icons/favorite.svg" alt="Heart" className="w-full h-full" />
                      )}
                    </div>
                  ) : (
                    <div className="w-5 h-5 border-2 border-muted-foreground/30 rounded transition-all duration-200"></div>
                  )}
                </div>
              ))}
            </div>

            {(error || biometricError) && (
              <div className="text-center mb-5 p-2.5 bg-destructive/10 border border-destructive/20 rounded-lg">
                <p className="text-destructive text-xs font-medium">{error || biometricError}</p>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2.5 mb-5 justify-items-center">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => (
                <Button
                  key={number}
                  onClick={() => addDigit(number.toString())}
                  disabled={pin.length === 4}
                  className="w-14 h-14 text-lg font-normal bg-muted hover:bg-muted/80 text-foreground border-0 rounded-full transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
                >
                  {number}
                </Button>
              ))}
              <Button
                onClick={clearPin}
                disabled={pin.length === 0}
                className="w-14 h-14 text-sm font-normal bg-muted hover:bg-muted/80 text-foreground border-0 rounded-full transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
              >
                C
              </Button>
              <Button
                onClick={() => addDigit("0")}
                disabled={pin.length === 4}
                className="w-14 h-14 text-lg font-normal bg-muted hover:bg-muted/80 text-foreground border-0 rounded-full transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
              >
                0
              </Button>
              <Button
                onClick={removeDigit}
                disabled={pin.length === 0}
                className="w-14 h-14 text-sm font-normal bg-muted hover:bg-muted/80 text-foreground border-0 rounded-full transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
              >
                ←
              </Button>
            </div>
          </>
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <Image src="/icons/fingerprint.svg" alt="Biometric" width={64} height={64} className="object-contain" />
            </div>
            <p className="text-muted-foreground text-sm mb-6">
              {isBiometricAuthenticating ? "Authenticating..." : "Tap below to authenticate"}
            </p>
            <Button
              onClick={handleBiometricAuth}
              disabled={isBiometricAuthenticating}
              className="w-full h-12 text-sm font-bold bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {isBiometricAuthenticating
                ? "Authenticating..."
                : `Use ${
                    biometricCapabilities.deviceType === "ios"
                      ? "Face ID"
                      : biometricCapabilities.type === "face"
                        ? "Face Unlock"
                        : "Fingerprint"
                  }`}
            </Button>
          </div>
        )}

        {authMethod === "biometric" && biometricError && !showPinSetup && (
          <button
            onClick={async () => {
              const { setItem } = await import("@/lib/idb")
              await setItem(AUTH_METHOD_KEY, "pin")
              setAuthMethod("pin")
              setBiometricError("")
              setShowPinSetup(true)
            }}
            className="w-full py-3 text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center justify-center gap-2 border-t border-border pt-4"
          >
            <Image src="/icons/lock.svg" alt="Lock" width={16} height={16} className="object-contain" />
            <span>Use PIN Instead</span>
          </button>
        )}
      </div>
    </div>
  )
}
