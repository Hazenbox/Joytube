import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"

export default defineSchema({
  videos: defineTable({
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
    addedAt: v.string(),
  }).index("by_contentType", ["contentType"]).index("by_isShorts", ["isShorts"]),

  channels: defineTable({
    name: v.string(),
    avatar: v.string(),
    subscriberCount: v.string(),
    videoCount: v.string(),
    description: v.string(),
    channelUrl: v.string(),
    addedAt: v.string(),
  }),
})

