# JoyTube - Safe YouTube for Kids

A safe and curated YouTube experience for children with parental controls, content filtering, and PIN protection. Built with Next.js 15, React 19, and TypeScript.

## Features

### Core Features
- **PIN Protection** - Secure library access with 4-digit PIN or biometric authentication
- **Content Management** - Add videos, shorts, playlists, and channels to your library
- **YouTube Search** - Direct YouTube video search with one-click add functionality
- **Video Playback** - Full-screen video player with auto-rotate to landscape
- **PWA Support** - Install as a Progressive Web App on mobile and desktop
- **Responsive Design** - Works seamlessly on all screen sizes

### Security Features
- Library PIN protection with auto-lock
- Biometric authentication support (Face ID, Fingerprint)
- Secure server-side API key handling
- Error boundaries for graceful error handling

### Content Features
- Add videos via URL or search
- Import entire playlists
- Organize content by type (videos, shorts, channels)
- Filter and manage library content
- Export/import library data

## Tech Stack

- **Framework**: Next.js 15.2.8 (App Router)
- **Language**: TypeScript 5
- **UI Library**: React 19
- **Styling**: Tailwind CSS 4.1.9
- **Components**: Radix UI + shadcn/ui
- **State Management**: React Context API
- **Backend**: Convex (optional)
- **Testing**: Jest + React Testing Library

## Getting Started

### Prerequisites

- Node.js 18+ 
- pnpm (recommended) or npm
- YouTube Data API v3 key

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Joytube
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   
   Create a `.env.local` file in the root directory:
   ```bash
   YOUTUBE_API_KEY=your-youtube-api-key-here
   ```
   
   **Get your API key:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing
   - Enable **YouTube Data API v3**
   - Create credentials (API Key)
   - Copy the key to your `.env.local` file

4. **Start the development server**
   ```bash
   pnpm dev
   ```

   The app will be available at `http://localhost:2022`

## Project Structure

```
Joytube/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   │   └── youtube/      # YouTube API endpoints
│   ├── add-content/       # Add content page
│   ├── video/            # Video player pages
│   └── page.tsx          # Home page
├── components/            # React components
│   ├── tabs/             # Tab components
│   ├── ui/               # Reusable UI components
│   └── ...               # Feature components
├── contexts/             # React Context providers
├── hooks/                # Custom React hooks
├── lib/                  # Utility libraries
├── utils/                # Utility functions
├── config/               # Configuration files
└── __tests__/            # Test files
```

## Development

### Available Scripts

- `pnpm dev` - Start development server (port 2022)
- `pnpm dev:network` - Start dev server accessible on network (port 3000)
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm lint` - Run ESLint
- `pnpm test` - Run tests
- `pnpm test:watch` - Run tests in watch mode
- `pnpm test:coverage` - Run tests with coverage report

### Code Standards

- **TypeScript**: Strict mode enabled
- **Components**: Functional components with TypeScript
- **Styling**: Tailwind CSS with consistent design system
- **Buttons**: All buttons use pill-shaped (rounded-full) styling
- **Error Handling**: Standardized error boundaries and patterns

## API Routes

### YouTube API Endpoints

- `GET /api/youtube/video?videoId={id}` - Fetch video metadata
- `GET /api/youtube/playlist?playlistId={id}` - Fetch playlist data
- `GET /api/youtube/search?q={query}&maxResults={n}` - Search YouTube videos

All API routes:
- Use environment variables for API keys
- Include proper error handling
- Have timeout protection
- Return standardized error responses

## Testing

Tests are located in the `__tests__/` directory:

- `__tests__/utils/` - Utility function tests
- `__tests__/contexts/` - Context provider tests
- `__tests__/components/` - Component tests

Run tests:
```bash
pnpm test
```

## Deployment

### Environment Variables

Set the following environment variables in your deployment platform:

- `YOUTUBE_API_KEY` - Your YouTube Data API v3 key (required)

### Vercel Deployment

1. Push code to GitHub
2. Import repository in Vercel
3. Add `YOUTUBE_API_KEY` environment variable
4. Deploy

### Manual Deployment

See [MANUAL_DEPLOYMENT.md](./MANUAL_DEPLOYMENT.md) for detailed deployment instructions.

## Security

- ✅ API keys stored in environment variables only
- ✅ Server-side API proxy (keys never exposed to client)
- ✅ Error boundaries for graceful error handling
- ✅ Input validation on API routes
- ✅ Secure PIN storage in localStorage

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Ensure all tests pass
6. Submit a pull request

## Troubleshooting

See [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) for common issues and solutions.

## License

This project is private and proprietary.

## Support

For issues and questions, please check the documentation files:
- [SETUP.md](./SETUP.md) - Setup instructions
- [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) - Common issues
- [MANUAL_DEPLOYMENT.md](./MANUAL_DEPLOYMENT.md) - Deployment guide

