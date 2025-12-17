"use client"

import { useState, useEffect } from "react"
import { X } from "lucide-react"

interface TourStep {
  target: string
  title: string
  description: string
  position: "top" | "bottom" | "left" | "right"
}

const tourSteps: TourStep[] = [
  {
    target: "home-tab",
    title: "Home",
    description: "Browse your videos, playlists, and channels in an organized grid layout.",
    position: "top",
  },
  {
    target: "library-tab",
    title: "Library",
    description: "Your saved content secured with PIN and optional biometric authentication.",
    position: "top",
  },
  {
    target: "settings-tab",
    title: "More",
    description: "Manage settings, share content, backup data, and restart this tour anytime.",
    position: "top",
  },
  {
    target: "shuffle-button",
    title: "Shuffle Videos",
    description: "Randomize your video order for a fresh viewing experience.",
    position: "bottom",
  },
]

interface ProductTourProps {
  isOpen: boolean
  onCloseAction: () => void
}

export default function ProductTour({ isOpen, onCloseAction }: ProductTourProps) {
  const [showWelcome, setShowWelcome] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [highlightPosition, setHighlightPosition] = useState({ top: 0, left: 0, width: 0, height: 0 })

  useEffect(() => {
    if (!isOpen || showWelcome) return

    const updateHighlight = () => {
      const step = tourSteps[currentStep]
      let element: HTMLElement | null = null

      switch (step.target) {
        case "home-tab":
          element = document.querySelector('button img[alt="Home"]')?.closest("button") as HTMLElement
          break
        case "library-tab":
          element = document.querySelector('button img[alt="Library"]')?.closest("button") as HTMLElement
          break
        case "settings-tab":
          element = document.querySelector('button img[alt="More"]')?.closest("button") as HTMLElement
          if (!element) {
            // Fallback: find the last button in navigation
            const navButtons = document.querySelectorAll("nav button")
            element = navButtons[navButtons.length - 1] as HTMLElement
          }
          break
        case "shuffle-button":
          element = document.querySelector('button[title="Shuffle Videos"]') as HTMLElement
          if (!element) {
            // Fallback: find button with shuffle icon
            element = document.querySelector('button img[alt="Shuffle"]')?.closest("button") as HTMLElement
          }
          break
      }

      if (element) {
        const rect = element.getBoundingClientRect()
        setHighlightPosition({
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
        })
      }
    }

    updateHighlight()
    window.addEventListener("resize", updateHighlight)

    return () => {
      window.removeEventListener("resize", updateHighlight)
    }
  }, [currentStep, isOpen, showWelcome])

  if (!isOpen) return null

  if (showWelcome) {
    return (
      <div className="fixed inset-0 z-[200] flex items-end justify-center bg-black/80 backdrop-blur-sm">
        <div className="relative bg-[#1a1a1a] border-t border-[#3a3a3a] rounded-t-2xl shadow-2xl w-full max-w-lg animate-in slide-in-from-bottom duration-300">
          <div className="px-6 pt-6 pb-8">
            <button onClick={onCloseAction} className="absolute top-4 right-4 text-[#999] hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-white font-bold mb-2 text-xl">Welcome to JoyTube!</h2>
            <p className="text-[#d9d9d9] text-sm leading-relaxed mb-6">
              A safe, curated video platform for kids. Take a quick tour to get started.
            </p>

            <div className="flex items-center gap-3">
              <button
                onClick={onCloseAction}
                className="flex-1 px-4 bg-[#272727] hover:bg-[#3a3a3a] text-white rounded-full text-sm transition-colors py-3"
              >
                Skip Tour
              </button>
              <button
                onClick={() => setShowWelcome(false)}
                className="flex-1 px-4 bg-[#BB2619] hover:bg-[#d32f2f] text-white rounded-full text-sm font-semibold transition-colors py-3"
              >
                Start Tour
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const currentTourStep = tourSteps[currentStep]
  const isLastStep = currentStep === tourSteps.length - 1

  const handleNext = () => {
    if (isLastStep) {
      onCloseAction()
    } else {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSkip = () => {
    onCloseAction()
  }

  const getTooltipPosition = () => {
    const padding = 16
    const tooltipWidth = 280
    const tooltipHeight = 200
    const bottomNavHeight = 80

    switch (currentTourStep.position) {
      case "top":
        return {
          top: Math.max(padding, highlightPosition.top - tooltipHeight - 24),
          left: Math.max(
            padding,
            Math.min(
              window.innerWidth - tooltipWidth - padding,
              highlightPosition.left + highlightPosition.width / 2 - tooltipWidth / 2,
            ),
          ),
        }
      case "bottom":
        return {
          top: Math.min(
            window.innerHeight - bottomNavHeight - tooltipHeight - padding,
            highlightPosition.top + highlightPosition.height + 16,
          ),
          left: Math.max(
            padding,
            Math.min(
              window.innerWidth - tooltipWidth - padding,
              highlightPosition.left + highlightPosition.width / 2 - tooltipWidth / 2,
            ),
          ),
        }
      case "left":
        return {
          top: highlightPosition.top + highlightPosition.height / 2 - 80,
          left: highlightPosition.left - tooltipWidth - 16,
        }
      case "right":
        return {
          top: highlightPosition.top + highlightPosition.height / 2 - 80,
          left: highlightPosition.left + highlightPosition.width + 16,
        }
    }
  }

  const tooltipPosition = getTooltipPosition()

  return (
    <div className="fixed inset-0 z-[200]">
      <div className="absolute inset-0 bg-black/85 backdrop-blur-sm opacity-0" />

      {/* Spotlight cutout - makes highlighted element fully visible */}
      <div
        className="absolute rounded-lg transition-all duration-300 bg-muted opacity-0"
        style={{
          top: highlightPosition.top - 8,
          left: highlightPosition.left - 8,
          width: highlightPosition.width + 16,
          height: highlightPosition.height + 16,
          mixBlendMode: "destination-out" as React.CSSProperties["mixBlendMode"],
        }}
      />

      {/* Red border around highlighted element */}
      <div
        className="absolute border-4 border-[#BB2619] rounded-lg transition-all duration-300 pointer-events-none"
        style={{
          top: highlightPosition.top - 8,
          left: highlightPosition.left - 8,
          width: highlightPosition.width + 16,
          height: highlightPosition.height + 16,
        }}
      />

      {/* Tooltip */}
      <div
        className="absolute bg-[#1a1a1a] border border-[#3a3a3a] rounded-lg shadow-2xl p-4 transition-all duration-300"
        style={{
          top: tooltipPosition.top,
          left: tooltipPosition.left,
          width: 280,
        }}
      >
        <button onClick={handleSkip} className="absolute top-2 right-2 text-[#999] hover:text-white transition-colors">
          <X className="w-4 h-4" />
        </button>

        <div className="mb-4">
          <h3 className="text-white text-base font-semibold mb-1.5">{currentTourStep.title}</h3>
          <p className="text-[#d9d9d9] text-xs leading-relaxed">{currentTourStep.description}</p>
        </div>

        <div className="flex items-center justify-center gap-1.5 mb-4">
          {tourSteps.map((_, index) => (
            <div
              key={index}
              className={`w-1.5 h-1.5 rounded-full transition-all ${
                index === currentStep ? "bg-[#BB2619] w-5" : "bg-[#3a3a3a]"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-2">
          <button onClick={handleSkip} className="text-[#999] hover:text-white text-xs transition-colors">
            Skip Tour
          </button>

          <div className="flex items-center gap-2">
            {currentStep > 0 && (
              <button
                onClick={handlePrevious}
                className="px-3 py-1.5 bg-[#272727] hover:bg-[#3a3a3a] text-white rounded-full text-xs transition-colors"
              >
                Back
              </button>
            )}
            <button
              onClick={handleNext}
              className="px-3 py-1.5 bg-[#BB2619] hover:bg-[#d32f2f] text-white rounded-full text-xs font-semibold transition-colors"
            >
              {isLastStep ? "Get Started" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
