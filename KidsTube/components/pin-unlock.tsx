"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Lock, Eye, EyeOff, Settings, Key, Shield, Clock, Plus, RotateCcw } from "lucide-react"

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
  const [pin, setPin] = useState("")
  const [error, setError] = useState("")
  const [showSettings, setShowSettings] = useState(false)
  const [showPinSetup, setShowPinSetup] = useState(false)
  const [setupPin, setSetupPin] = useState("")
  const [confirmPin, setConfirmPin] = useState("")
  const [settings, setSettings] = useState<PinSettings>({
    customPin: "",
    useCustomPin: false,
    showPin: false,
    autoLock: true,
    lockTimeout: 30
  })
  
  const STORAGE_KEY = "kidstube-pin-settings"
  const UNLOCK_KEY = "kidstube-library-unlocked"

  // Load settings from localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem(STORAGE_KEY)
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings)
        setSettings(parsed)
        
        // Only show PIN setup if no custom PIN is set
        if (!parsed.customPin || parsed.customPin.length !== 4) {
          setShowPinSetup(true)
        } else {
          // PIN exists, don't show setup
          setShowPinSetup(false)
        }
      } catch (error) {
        console.error('Error loading PIN settings:', error)
        setShowPinSetup(true)
      }
    } else {
      // First time user - show PIN setup
      setShowPinSetup(true)
    }

    // Check if library is already unlocked
    const isUnlocked = localStorage.getItem(UNLOCK_KEY)
    if (isUnlocked === 'true') {
      onUnlock()
    }
  }, [onUnlock])

  // Save settings to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  }, [settings])

  // Auto-lock functionality
  useEffect(() => {
    if (!settings.autoLock || !isVisible) return

    const timeout = setTimeout(() => {
      localStorage.removeItem(UNLOCK_KEY)
      window.location.reload() // Force reload to show PIN screen
    }, settings.lockTimeout * 60 * 1000)

    return () => clearTimeout(timeout)
  }, [settings.autoLock, settings.lockTimeout, isVisible])

  // Get current PIN to use
  const currentPin = useMemo(() => {
    return settings.useCustomPin && settings.customPin.length === 4 
      ? settings.customPin 
      : null // No default PIN
  }, [settings.useCustomPin, settings.customPin])

  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      // No longer needed since auto-validation is implemented
    }
  }, [])

  const addDigit = useCallback((digit: string) => {
    if (pin.length < 4) {
      const newPin = pin + digit
      setPin(newPin)
      setError("")
      
      // Auto-validate when 4 digits are entered
      if (newPin.length === 4) {
        setTimeout(() => {
          if (newPin === currentPin) {
            // Auto-unlock
            setError("")
            setPin("")
            localStorage.setItem(UNLOCK_KEY, 'true')
            onUnlock()
          } else {
            // Error: Handle failed attempts
            setError(`Incorrect PIN.`)
            setPin("")
          }
        }, 300) // UX delay for better visual feedback
      }
    }
  }, [pin, currentPin, onUnlock])

  const removeDigit = useCallback(() => {
    setPin(pin.slice(0, -1))
  }, [pin])

  const clearPin = useCallback(() => {
    setPin("")
    setError("")
  }, [])

  const updateSettings = useCallback((newSettings: Partial<PinSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }))
  }, [])

  const resetToDefault = useCallback(() => {
    setSettings({
      customPin: "",
      useCustomPin: false,
      showPin: false,
      autoLock: true,
      lockTimeout: 30
    })
    setError("")
    setShowPinSetup(true)
  }, [])

  const handlePinSetup = useCallback(() => {
    if (setupPin.length !== 4) {
      setError("PIN must be exactly 4 digits")
      return
    }
    
    if (setupPin !== confirmPin) {
      setError("PINs do not match")
      return
    }
    
    // Set the custom PIN
    updateSettings({ 
      customPin: setupPin, 
      useCustomPin: true 
    })
    
    setShowPinSetup(false)
    setSetupPin("")
    setConfirmPin("")
    setError("")
    
    // Auto-unlock after setting PIN
    localStorage.setItem(UNLOCK_KEY, 'true')
    onUnlock()
  }, [setupPin, confirmPin, updateSettings, onUnlock])

  if (!isVisible) return null

  // PIN Setup Mode
  if (showPinSetup) {
    return (
      <div className="absolute inset-0 bg-gradient-to-br from-[#0f0f0f]/95 via-[#1a1a1a]/95 to-[#0f0f0f]/95 flex items-center justify-center z-30 font-['Roboto']">
        <div className="bg-[#272727] rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-12 bg-gradient-to-br from-[#BB2619] to-[#a0221a] rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <Lock className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-white text-lg font-bold mb-2">Setup Library PIN</h2>
            <p className="text-[#d9d9d9] text-sm">Create a 4-digit PIN to secure your library</p>
          </div>

          {/* PIN Input */}
          <div className="space-y-4 mb-6">
            <div>
              <label className="text-white text-sm font-medium mb-2 block">Enter PIN</label>
              <input
                type="password"
                maxLength={4}
                value={setupPin}
                onChange={(e) => setSetupPin(e.target.value.replace(/\D/g, ''))}
                className="w-full bg-[#1a1a1a] border border-[#1a1a1a] text-white px-3 py-2 rounded-md text-center font-mono text-lg focus:outline-none focus:ring-2 focus:ring-[#BB2619] focus:border-transparent"
                placeholder="1234"
              />
            </div>
            
            <div>
              <label className="text-white text-sm font-medium mb-2 block">Confirm PIN</label>
              <input
                type="password"
                maxLength={4}
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                className="w-full bg-[#1a1a1a] border border-[#1a1a1a] text-white px-3 py-2 rounded-md text-center font-mono text-lg focus:outline-none focus:ring-2 focus:ring-[#BB2619] focus:border-transparent"
                placeholder="1234"
              />
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-[#BB2619]/10 border border-[#BB2619]/20 rounded-lg">
              <p className="text-[#BB2619] text-sm font-medium">{error}</p>
            </div>
          )}

          {/* Setup Button */}
          <Button
            onClick={handlePinSetup}
            disabled={setupPin.length !== 4 || confirmPin.length !== 4}
            className="w-full h-12 text-lg font-bold bg-[#BB2619] hover:bg-[#a0221a] text-white border-0 transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
          >
            Set PIN & Unlock
          </Button>
        </div>
      </div>
    )
  }

  // PIN Unlock Mode
  return (
    <div className="absolute inset-0 bg-gradient-to-br from-[#0f0f0f]/95 via-[#1a1a1a]/95 to-[#0f0f0f]/95 flex items-center justify-center z-30 font-['Roboto']">
      <div className="bg-[#272727] rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-12 bg-gradient-to-br from-[#BB2619] to-[#a0221a] rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Lock className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-white text-lg font-bold mb-2">Library Locked</h2>
          <p className="text-[#d9d9d9] text-sm">Enter your 4-digit PIN to unlock</p>
        </div>

        {/* PIN Display with Local SVG Icons */}
        <div className="flex justify-center mb-8">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="mx-2">
              {index < pin.length ? (
                // Show different local SVG icons for each digit entered
                <div className="w-6 h-6 transition-all duration-200 scale-110">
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
                // Show empty state with subtle border
                <div className="w-6 h-6 border-2 border-[#555] rounded transition-all duration-200"></div>
              )}
            </div>
          ))}
        </div>

        {/* Error Message */}
        {error && (
          <div className="text-center mb-6 p-3 bg-[#BB2619]/10 border border-[#BB2619]/20 rounded-lg">
            <p className="text-[#BB2619] text-sm font-medium">{error}</p>
          </div>
        )}

        {/* Number Pad */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => (
            <Button
              key={number}
              onClick={() => addDigit(number.toString())}
              disabled={pin.length === 4}
              className="w-16 h-16 text-xl font-normal bg-[#0f0f0f] hover:bg-[#1a1a1a] text-white border-0 rounded-full transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
            >
              {number}
            </Button>
          ))}
          <Button
            onClick={clearPin}
            disabled={pin.length === 0}
            className="w-16 h-16 text-lg font-normal bg-[#0f0f0f] hover:bg-[#1a1a1a] text-white border-0 rounded-full transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
          >
            C
          </Button>
          <Button
            onClick={() => addDigit("0")}
            disabled={pin.length === 4}
            className="w-16 h-16 text-xl font-normal bg-[#0f0f0f] hover:bg-[#1a1a1a] text-white border-0 rounded-full transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
          >
            0
          </Button>
          <Button
            onClick={removeDigit}
            disabled={pin.length === 0}
            className="w-16 h-16 text-lg font-normal bg-[#0f0f0f] hover:bg-[#1a1a1a] text-white border-0 rounded-full transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
          >
            ←
          </Button>
        </div>

        {/* Settings Toggle */}
        <div className="text-center">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="text-[#d9d9d9] hover:text-white text-sm flex items-center justify-center mx-auto gap-2 transition-colors"
          >
            <Settings className="w-4 h-4" />
            {showSettings ? "Hide Settings" : "Show Settings"}
          </button>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="mt-6 p-4 bg-[#1a1a1a] rounded-lg border border-[#3a3a3a]">
            <h3 className="text-white font-medium mb-4 flex items-center gap-2">
              <Key className="w-4 h-4" />
              PIN Settings
            </h3>
            
            {/* Custom PIN */}
            <div className="mb-4">
              <label className="text-[#d9d9d9] text-sm block mb-2">Custom PIN (4 digits)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={4}
                  value={settings.customPin}
                  onChange={(e) => updateSettings({ customPin: e.target.value.replace(/\D/g, '') })}
                  className="flex-1 bg-[#0f0f0f] border border-[#3a3a3a] text-white px-3 py-2 rounded-md text-center font-mono"
                  placeholder="1234"
                />
                <Button
                  onClick={() => updateSettings({ useCustomPin: !settings.useCustomPin })}
                  className={`px-4 py-2 ${settings.useCustomPin ? 'bg-[#BB2619]' : 'bg-[#555]'} text-white`}
                >
                  {settings.useCustomPin ? "Use" : "Set"}
                </Button>
              </div>
            </div>

            {/* Auto-lock */}
            <div className="mb-4">
              <label className="flex items-center gap-2 text-[#d9d9d9] text-sm">
                <input
                  type="checkbox"
                  checked={settings.autoLock}
                  onChange={(e) => updateSettings({ autoLock: e.target.checked })}
                  className="rounded"
                />
                Auto-lock after inactivity
              </label>
            </div>

            {/* Lock timeout */}
            {settings.autoLock && (
              <div className="mb-4">
                <label className="text-[#d9d9d9] text-sm block mb-2">Lock timeout (minutes)</label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={settings.lockTimeout}
                  onChange={(e) => updateSettings({ lockTimeout: parseInt(e.target.value) || 30 })}
                  className="w-full bg-[#0f0f0f] border border-[#3a3a3a] text-white px-3 py-2 rounded-md text-center"
                />
              </div>
            )}

            {/* Reset PIN */}
            <div className="text-center">
              <Button
                onClick={resetToDefault}
                className="px-4 py-2 bg-[#555] hover:bg-[#666] text-white text-sm flex items-center gap-2 mx-auto"
              >
                <RotateCcw className="w-4 h-4" />
                Reset PIN
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
