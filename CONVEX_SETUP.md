# Convex Setup Guide for JoyTube

## ✅ Setup Complete!

Your project is now connected to Convex! The deployment is live at:
**https://dashboard.convex.dev/d/colorful-dinosaur-894**

## What's Been Done

1. ✅ Convex package installed
2. ✅ Schema created (`convex/schema.ts`) with `videos` and `channels` tables
3. ✅ Functions created (`convex/videos.ts` and `convex/channels.ts`)
4. ✅ Connected to deployment: `dev:colorful-dinosaur-894`
5. ✅ Environment variables configured in `.env.local`
6. ✅ TypeScript types generated in `convex/_generated/`
7. ✅ Convex provider added to app layout

## Current Status

- **Deployment**: `dev:colorful-dinosaur-894`
- **Team**: `hazenbox`
- **Project**: `joytube`
- **URL**: `https://colorful-dinosaur-894.convex.cloud`

## Using Convex

### Option 1: Keep Current Setup (localStorage)
The app currently uses `VideoContext` with localStorage. This works fine for local development.

### Option 2: Switch to Convex (Recommended for Production)
To use Convex for data storage:

1. Update `app/layout.tsx`:
   ```tsx
   // Change this:
   import { VideoProvider } from "@/contexts/VideoContext"
   
   // To this:
   import { VideoProviderConvex as VideoProvider } from "@/contexts/VideoContextConvex"
   ```

2. Restart your dev server

### Running Convex Dev Server

While developing, run Convex in watch mode:

```bash
pnpm run convex:dev
```

Or:
```bash
npx convex dev
```

This will:
- Watch for changes in `convex/` directory
- Auto-deploy functions on save
- Regenerate TypeScript types
- Show function logs

## Convex Functions Available

### Videos
- `api.videos.getAll` - Get all videos
- `api.videos.getByFilter` - Get videos by filter (videos/shorts/playlists)
- `api.videos.getVideosOnly` - Get only videos (not shorts)
- `api.videos.getShortsOnly` - Get only shorts
- `api.videos.getPlaylistsOnly` - Get only playlists
- `api.videos.add` - Add a video
- `api.videos.update` - Update a video
- `api.videos.remove` - Delete a video
- `api.videos.removeMany` - Delete multiple videos

### Channels
- `api.channels.getAll` - Get all channels
- `api.channels.add` - Add a channel
- `api.channels.update` - Update a channel
- `api.channels.remove` - Delete a channel

## Database Schema

### Videos Table
- `title`, `description`, `link`, `thumbnail`
- `channel`, `views`, `timestamp`, `duration`
- `channelAvatar` (optional)
- `contentType`: "video" | "playlist" | "shorts" | "channel"
- `isShorts`: boolean
- `addedAt`: string (ISO date)

**Indexes:**
- `by_contentType` - For filtering by content type
- `by_isShorts` - For filtering shorts

### Channels Table
- `name`, `avatar`, `subscriberCount`, `videoCount`
- `description`, `channelUrl`
- `addedAt`: string (ISO date)

## Migration from localStorage

If you have existing data in localStorage, you can create a migration script:

```typescript
// Example migration script
const videos = JSON.parse(localStorage.getItem("kidstube-videos") || "[]")
for (const video of videos) {
  await addVideoMutation({ ...video })
}
```

## Troubleshooting

- **"Convex URL not set"**: Check `.env.local` has `NEXT_PUBLIC_CONVEX_URL`
- **"Functions not found"**: Run `npx convex dev` to deploy
- **Type errors**: Run `npx convex dev` to regenerate types
- **Connection issues**: Verify `.env.local` exists and has the correct URL

## Next Steps

1. **Test Convex**: Switch to `VideoProviderConvex` and test adding videos
2. **Deploy to Production**: When ready, deploy to production deployment
3. **Monitor**: Use the Convex dashboard to monitor your data and functions

## Resources

- **Dashboard**: https://dashboard.convex.dev/d/colorful-dinosaur-894
- **Docs**: https://docs.convex.dev
- **Community**: https://convex.dev/community

