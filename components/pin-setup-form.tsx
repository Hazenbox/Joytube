"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import { PinInput } from "./pin-input"

interface PinSetupFormProps {
  setupPin: string
  confirmPin: string
  error: string
  onSetupPinChange: (pin: string) => void
  onConfirmPinChange: (pin: string) => void
  onSetup: () => void
  onCancel: () => void
}

export function PinSetupForm({
  setupPin,
  confirmPin,
  error,
  onSetupPinChange,
  onConfirmPinChange,
  onSetup,
  onCancel,
}: PinSetupFormProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Set Library PIN</h2>
        <p className="text-muted-foreground text-sm">
          Create a 4-digit PIN to protect your library
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-white text-sm font-medium mb-2 block">
            Enter PIN
          </label>
          <div className="flex justify-center gap-2">
            {[0, 1, 2, 3].map((index) => (
              <div
                key={index}
                className={`w-3 h-3 rounded-full border-2 transition-all ${
                  index < setupPin.length
                    ? "bg-white border-white"
                    : "border-white/30 bg-transparent"
                }`}
              />
            ))}
          </div>
        </div>

        <div>
          <label className="text-white text-sm font-medium mb-2 block">
            Confirm PIN
          </label>
          <div className="flex justify-center gap-2">
            {[0, 1, 2, 3].map((index) => (
              <div
                key={index}
                className={`w-3 h-3 rounded-full border-2 transition-all ${
                  index < confirmPin.length
                    ? "bg-white border-white"
                    : "border-white/30 bg-transparent"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {error && (
        <p className="text-red-500 text-sm text-center min-h-[20px]">{error}</p>
      )}
      {!error && <div className="min-h-[20px]" />}

      <div className="grid grid-cols-3 gap-4 max-w-xs mx-auto">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
          <button
            key={num}
            onClick={() => {
              if (setupPin.length < 4) {
                onSetupPinChange(setupPin + num.toString())
              } else if (confirmPin.length < 4) {
                onConfirmPinChange(confirmPin + num.toString())
              }
            }}
            className="w-16 h-16 rounded-full bg-[#272727] hover:bg-[#3a3a3a] text-white text-xl font-semibold transition-colors active:scale-95"
          >
            {num}
          </button>
        ))}
        <button
          onClick={() => {
            if (confirmPin.length > 0) {
              onConfirmPinChange(confirmPin.slice(0, -1))
            } else if (setupPin.length > 0) {
              onSetupPinChange(setupPin.slice(0, -1))
            }
          }}
          className="w-16 h-16 rounded-full bg-[#272727] hover:bg-[#3a3a3a] text-white text-sm font-medium transition-colors active:scale-95"
        >
          Clear
        </button>
        <button
          onClick={() => {
            if (setupPin.length < 4) {
              onSetupPinChange(setupPin + "0")
            } else if (confirmPin.length < 4) {
              onConfirmPinChange(confirmPin + "0")
            }
          }}
          className="w-16 h-16 rounded-full bg-[#272727] hover:bg-[#3a3a3a] text-white text-xl font-semibold transition-colors active:scale-95"
        >
          0
        </button>
        <button
          onClick={() => {
            if (confirmPin.length > 0) {
              onConfirmPinChange(confirmPin.slice(0, -1))
            } else if (setupPin.length > 0) {
              onSetupPinChange(setupPin.slice(0, -1))
            }
          }}
          className="w-16 h-16 rounded-full bg-[#272727] hover:bg-[#3a3a3a] text-white text-sm font-medium transition-colors active:scale-95 flex items-center justify-center"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 001.414.586H19a2 2 0 002-2V7a2 2 0 00-2-2h-8.172a2 2 0 00-1.414.586L3 12z"
            />
          </svg>
        </button>
      </div>

      <div className="flex gap-3 pt-4">
        <Button
          onClick={onCancel}
          variant="outline"
          className="flex-1 rounded-full"
        >
          Cancel
        </Button>
        <Button
          onClick={onSetup}
          disabled={setupPin.length !== 4 || confirmPin.length !== 4}
          className="flex-1 rounded-full"
        >
          Set PIN
        </Button>
      </div>
    </div>
  )
}

