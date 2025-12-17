"use client"

import { useState, useEffect, createContext, useContext, ReactNode } from "react"

interface ToastComponentProps {
  message?: string
  type?: "success" | "error" | "info"
  duration?: number
  onClose?: () => void
  children?: ReactNode
  variant?: "default" | "destructive"
}

export function Toast({ message, type = "success", duration = 3000, onClose, children, variant = "default" }: ToastComponentProps) {
  useEffect(() => {
    if (onClose && duration) {
      const timer = setTimeout(() => {
        onClose()
      }, duration)

      return () => clearTimeout(timer)
    }
  }, [duration, onClose])

  if (children) {
    return <div className="toast">{children}</div>
  }

  const bgColor = type === "success" ? "bg-green-600" : type === "error" ? "bg-red-600" : "bg-blue-600"
  const icon = type === "success" ? "✅" : type === "error" ? "❌" : "ℹ️"

  return (
    <div className={`fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-in slide-in-from-bottom-2 duration-300`}>
      <span className="text-lg">{icon}</span>
      <span className="font-medium">{message}</span>
    </div>
  )
}

// Toast context for managing multiple toasts
interface ToastContextType {
  toasts: Array<{ id: string; message: string; type: "success" | "error" | "info" }>
  showToast: (message: string, type?: "success" | "error" | "info") => void
  removeToast: (id: string) => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider")
  }
  return context
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Array<{ id: string; message: string; type: "success" | "error" | "info" }>>([])

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    const id = Date.now().toString()
    setToasts(prev => [...prev, { id, message, type }])
    
    // Auto remove after 3 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(toast => toast.id !== id))
    }, 3000)
  }

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id))
  }

  return (
    <ToastContext.Provider value={{ toasts, showToast, removeToast }}>
      {children}
      {/* Render all toasts */}
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </ToastContext.Provider>
  )
}

// Stub components for compatibility with toaster.tsx
export function ToastClose() {
  return null
}

export function ToastDescription({ children }: { children: ReactNode }) {
  return <div>{children}</div>
}

export function ToastTitle({ children }: { children: ReactNode }) {
  return <div className="font-semibold">{children}</div>
}

export function ToastViewport() {
  return null
}

export type ToastActionElement = React.ReactElement

export type ToastProps = {
  id?: string
  title?: React.ReactNode
  description?: React.ReactNode
  action?: ToastActionElement
  variant?: 'default' | 'destructive'
  open?: boolean
  onOpenChange?: (open: boolean) => void
}
