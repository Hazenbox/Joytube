/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // Linting errors will now fail the build - fix errors instead of ignoring
    ignoreDuringBuilds: false,
  },
  typescript: {
    // TypeScript errors will now fail the build - fix errors instead of ignoring
    ignoreBuildErrors: false,
  },
  images: {
    unoptimized: true,
  },
  // Performance optimizations
  swcMinify: true,
  compress: true,
  // Bundle optimization
  experimental: {
    optimizePackageImports: ['lucide-react', '@radix-ui/react-icons'],
  },
  // Webpack optimizations
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Optimize bundle splitting
      config.optimization = {
        ...config.optimization,
        splitChunks: {
          chunks: 'all',
          cacheGroups: {
            default: false,
            vendors: false,
            // Vendor chunk for large libraries
            vendor: {
              name: 'vendor',
              chunks: 'all',
              test: /node_modules/,
              priority: 20,
            },
            // Separate chunk for UI components
            ui: {
              name: 'ui',
              chunks: 'all',
              test: /[\\/]components[\\/]ui[\\/]/,
              priority: 30,
            },
            // Common chunk for shared code
            common: {
              name: 'common',
              minChunks: 2,
              chunks: 'all',
              priority: 10,
              reuseExistingChunk: true,
            },
          },
        },
      }
    }
    return config
  },
}

export default nextConfig
