/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable ESLint during builds to catch issues early
  eslint: {
    ignoreDuringBuilds: false,
  },
  // Enable TypeScript checking during builds
  typescript: {
    ignoreBuildErrors: false,
  },
  // Keep images unoptimized for external YouTube thumbnails
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.ytimg.com',
      },
      {
        protocol: 'https',
        hostname: 'yt3.ggpht.com',
      },
    ],
  },
}

export default nextConfig
