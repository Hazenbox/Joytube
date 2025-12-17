import { mutation, query } from "./_generated/server"
import { v } from "convex/values"

// Get all channels
export const getAll = query({
  handler: async (ctx) => {
    return await ctx.db.query("channels").collect()
  },
})

// Add a channel
export const add = mutation({
  args: {
    name: v.string(),
    avatar: v.string(),
    subscriberCount: v.string(),
    videoCount: v.string(),
    description: v.string(),
    channelUrl: v.string(),
  },
  handler: async (ctx, args) => {
    const channelId = await ctx.db.insert("channels", {
      ...args,
      addedAt: new Date().toISOString(),
    })
    return channelId
  },
})

// Update a channel
export const update = mutation({
  args: {
    id: v.id("channels"),
    name: v.string(),
    avatar: v.string(),
    subscriberCount: v.string(),
    videoCount: v.string(),
    description: v.string(),
    channelUrl: v.string(),
  },
  handler: async (ctx, args) => {
    const { id, ...updateData } = args
    await ctx.db.patch(id, updateData)
  },
})

// Delete a channel
export const remove = mutation({
  args: { id: v.id("channels") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id)
  },
})

