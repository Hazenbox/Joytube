import type React from "react"
import type { Metadata, Viewport } from "next"
import { Onest } from "next/font/google"
import "./globals.css"
import { VideoProvider } from "@/contexts/VideoContext"
import { ToastProvider } from "@/components/ui/toast"
import { PWAInstallPrompt } from "@/components/pwa-install-prompt"
import { ConvexClientProvider } from "@/lib/convex-provider"
import { ErrorBoundary } from "@/components/error-boundary"
import { WebVitals } from "@/app/_components/web-vitals"

const onest = Onest({ 
  subsets: ["latin", "cyrillic"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-onest",
  display: "swap",
})

export const metadata: Metadata = {
  title: "JoyTube - Safe YouTube for Kids",
  description: "A safe and curated YouTube experience for children with parental controls and content filtering.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "JoyTube",
  },
  icons: {
    icon: "/icons/icon-192x192.png",
    shortcut: "/icons/icon-192x192.png",
    apple: "/icons/icon-192x192.png",
  },
  generator: 'v0.app'
}

export const viewport: Viewport = {
  themeColor: "#000000",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`dark ${onest.variable}`} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#000000" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="JoyTube" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="application-name" content="JoyTube" />
        <meta name="msapplication-TileColor" content="#ff0000" />
        <meta name="msapplication-tap-highlight" content="no" />
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        <link rel="apple-touch-icon" sizes="152x152" href="/icons/icon-192x192.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/icon-192x192.png" />
        <link rel="apple-touch-icon" sizes="167x167" href="/icons/icon-192x192.png" />
        <link rel="manifest" href="/manifest.json" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
        />
      </head>
      <body className={onest.className}>
        <ErrorBoundary>
        <ConvexClientProvider>
          <VideoProvider>
            <ToastProvider>
              {children}
              <PWAInstallPrompt />
                <WebVitals />
            </ToastProvider>
          </VideoProvider>
        </ConvexClientProvider>
        </ErrorBoundary>
      </body>
    </html>
  )
}
