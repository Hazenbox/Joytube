"use client"

import React from "react"

interface PinInputProps {
  pin: string
  error: string
  onDigitClick: (digit: string) => void
  onRemove: () => void
  onClear: () => void
}

export function PinInput({ pin, error, onDigitClick, onRemove, onClear }: PinInputProps) {
  return (
    <div className="space-y-6">
      {/* PIN Display */}
      <div className="flex justify-center gap-3">
        {[0, 1, 2, 3].map((index) => (
          <div
            key={index}
            className={`w-4 h-4 rounded-full border-2 transition-all ${
              index < pin.length
                ? "bg-white border-white"
                : "border-white/30 bg-transparent"
            }`}
          />
        ))}
      </div>

      {/* Error Message */}
      {error && (
        <p className="text-red-500 text-sm text-center min-h-[20px]">{error}</p>
      )}
      {!error && <div className="min-h-[20px]" />}

      {/* Number Pad */}
      <div className="grid grid-cols-3 gap-4 max-w-xs mx-auto">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
          <button
            key={num}
            onClick={() => onDigitClick(num.toString())}
            className="w-16 h-16 rounded-full bg-[#272727] hover:bg-[#3a3a3a] text-white text-xl font-semibold transition-colors active:scale-95"
          >
            {num}
          </button>
        ))}
        <button
          onClick={onClear}
          className="w-16 h-16 rounded-full bg-[#272727] hover:bg-[#3a3a3a] text-white text-sm font-medium transition-colors active:scale-95"
        >
          Clear
        </button>
        <button
          onClick={() => onDigitClick("0")}
          className="w-16 h-16 rounded-full bg-[#272727] hover:bg-[#3a3a3a] text-white text-xl font-semibold transition-colors active:scale-95"
        >
          0
        </button>
        <button
          onClick={onRemove}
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
    </div>
  )
}

