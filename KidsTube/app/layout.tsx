import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { VideoProvider } from "@/contexts/VideoContext"
import { ToastProvider } from "@/components/ui/toast"
import { ErrorBoundary } from "@/components/error-boundary"

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  preload: true,
})

export const metadata: Metadata = {
  title: "KidsTube - Safe YouTube for Kids",
  description: "A safe and curated YouTube experience for children with parental controls and content filtering.",
  manifest: "/manifest.json",
  keywords: ["kids", "youtube", "safe", "children", "videos", "parental controls"],
  authors: [{ name: "KidsTube" }],
  creator: "KidsTube",
  publisher: "KidsTube",
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: "/icons/KidsTube_app_icon.png",
    shortcut: "/icons/KidsTube_app_icon.png",
    apple: "/icons/KidsTube_app_icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "KidsTube",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://kidstube.app",
    title: "KidsTube - Safe YouTube for Kids",
    description: "A safe and curated YouTube experience for children with parental controls and content filtering.",
    siteName: "KidsTube",
  },
  twitter: {
    card: "summary_large_image",
    title: "KidsTube - Safe YouTube for Kids",
    description: "A safe and curated YouTube experience for children with parental controls and content filtering.",
  },
}

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="KidsTube" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="application-name" content="KidsTube" />
        <meta name="msapplication-TileColor" content="#ff0000" />
        <meta name="msapplication-tap-highlight" content="no" />
        <link rel="apple-touch-icon" href="/icons/KidsTube_logo_splash.png" />
        <link rel="apple-touch-icon" sizes="152x152" href="/icons/KidsTube_logo_splash.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/KidsTube_logo_splash.png" />
        <link rel="apple-touch-icon" sizes="167x167" href="/icons/KidsTube_logo_splash.png" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
        />
      </head>
      <body className={inter.className}>
        <ErrorBoundary>
          <VideoProvider>
            <ToastProvider>{children}</ToastProvider>
          </VideoProvider>
        </ErrorBoundary>
      </body>
    </html>
  )
}
