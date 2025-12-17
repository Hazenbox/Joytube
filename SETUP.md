# KidsTube Enhanced Setup Guide

## Setup Requirements

### 1. YouTube Data API v3 Key
The app uses the official YouTube Data API v3 for real data fetching.

**Get Your API Key:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable **YouTube Data API v3**
4. Create credentials (API Key)
5. Copy your API key

### 2. Environment Configuration
Add your API key to the v0 environment variables section.

**For local development**, create a `.env.local` file:

```bash
YOUTUBE_API_KEY=your-api-key-here
```

**Note**: The API key is server-side only for security.

## Installation & Setup

### Step 1: Install Dependencies
```bash
pnpm install
```

### Step 2: Configure YouTube API
- Add your API key to environment variables
- Ensure YouTube Data API v3 is enabled in Google Cloud Console

### Step 3: Start Development Server
```bash
pnpm dev
```

## Ready to Use!

Your KidsTube app is now ready with secure API key handling.
