import { mutation, query } from "./_generated/server"
import { v } from "convex/values"

// Get all videos
export const getAll = query({
  handler: async (ctx) => {
    return await ctx.db.query("videos").collect()
  },
})

// Get videos by filter
export const getByFilter = query({
  args: { filter: v.string() },
  handler: async (ctx, args) => {
    const allVideos = await ctx.db.query("videos").collect()
    
    switch (args.filter) {
      case "videos":
        return allVideos.filter((v) => v.contentType === "video" && !v.isShorts)
      case "shorts":
        return allVideos.filter((v) => v.isShorts || v.contentType === "shorts")
      case "playlists":
        return allVideos.filter((v) => v.contentType === "playlist")
      case "subscriptions":
        return allVideos.filter((v) => v.contentType === "channel")
      default:
        return allVideos
    }
  },
})

// Get only videos (not shorts)
export const getVideosOnly = query({
  handler: async (ctx) => {
    return await ctx.db
      .query("videos")
      .withIndex("by_contentType", (q) => q.eq("contentType", "video"))
      .filter((q) => q.eq(q.field("isShorts"), false))
      .collect()
  },
})

// Get only shorts
export const getShortsOnly = query({
  handler: async (ctx) => {
    return await ctx.db
      .query("videos")
      .withIndex("by_isShorts", (q) => q.eq("isShorts", true))
      .collect()
  },
})

// Get only playlists
export const getPlaylistsOnly = query({
  handler: async (ctx) => {
    return await ctx.db
      .query("videos")
      .withIndex("by_contentType", (q) => q.eq("contentType", "playlist"))
      .collect()
  },
})

// Add a video
export const add = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    link: v.string(),
    thumbnail: v.string(),
    channel: v.string(),
    views: v.string(),
    timestamp: v.string(),
    duration: v.string(),
    channelAvatar: v.optional(v.string()),
    contentType: v.union(v.literal("video"), v.literal("playlist"), v.literal("shorts"), v.literal("channel")),
    isShorts: v.boolean(),
  },
  handler: async (ctx, args) => {
    const videoId = await ctx.db.insert("videos", {
      ...args,
      addedAt: new Date().toISOString(),
    })
    return videoId
  },
})

// Update a video
export const update = mutation({
  args: {
    id: v.id("videos"),
    title: v.string(),
    description: v.string(),
    link: v.string(),
    thumbnail: v.string(),
    channel: v.string(),
    views: v.string(),
    timestamp: v.string(),
    duration: v.string(),
    channelAvatar: v.optional(v.string()),
    contentType: v.union(v.literal("video"), v.literal("playlist"), v.literal("shorts"), v.literal("channel")),
    isShorts: v.boolean(),
  },
  handler: async (ctx, args) => {
    const { id, ...updateData } = args
    await ctx.db.patch(id, updateData)
  },
})

// Delete a video
export const remove = mutation({
  args: { id: v.id("videos") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id)
  },
})

// Delete multiple videos
export const removeMany = mutation({
  args: { ids: v.array(v.id("videos")) },
  handler: async (ctx, args) => {
    await Promise.all(args.ids.map((id) => ctx.db.delete(id)))
  },
})

