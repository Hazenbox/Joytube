# 🔧 YouTube API Troubleshooting Guide

## 🚨 **Common Errors & Solutions**

### **1. "No video items found in response"**

**What it means:**
- YouTube API returned an empty response for a video ID
- Video might be private, deleted, or restricted
- API quota might be exceeded

**Solutions:**
- ✅ **Check video privacy**: Ensure video is public
- ✅ **Verify video exists**: Try opening the video in browser
- ✅ **Check API quota**: Monitor Google Cloud Console
- ✅ **Use fallback data**: App now handles this gracefully

**Enhanced Error Handling:**
```typescript
// Now provides detailed error information
if (data.error && data.error.code === 403) {
  throw new Error(`Video is private or restricted: ${videoId}`)
}
if (data.error && data.error.code === 400) {
  throw new Error(`Invalid YouTube API key`)
}
```

### **2. "Video not found: [VIDEO_ID]"**

**What it means:**
- Video ID is invalid or expired
- Video has been removed from YouTube
- API response format is unexpected

**Solutions:**
- ✅ **Validate video ID**: Check if it's 11 characters long
- ✅ **Test video accessibility**: Use browser to verify video exists
- ✅ **Check API response**: Enhanced logging shows full response
- ✅ **Fallback handling**: App continues with other videos

**New Validation:**
```typescript
// Video ID format validation
export function isValidVideoId(videoId: string): boolean {
  return videoId && videoId.length === 11 && /^[a-zA-Z0-9_-]+$/.test(videoId)
}
```

### **3. Playlist Not Adding to Library**

**What it means:**
- Playlist processing failed
- Some videos in playlist are unavailable
- API quota exceeded

**Solutions:**
- ✅ **Check playlist privacy**: Must be public
- ✅ **Verify playlist URL**: Use standard YouTube playlist format
- ✅ **Monitor console logs**: Enhanced debugging shows progress
- ✅ **Partial success**: App now adds available videos

**Enhanced Playlist Processing:**
```typescript
// Sequential processing with fallbacks
for (let index = 0; index < videoIds.length; index++) {
  try {
    const videoData = await fetchVideoDataAPI(videoId)
    videos.push(videoData)
  } catch (error) {
    // Add fallback data for failed videos
    videos.push(fallbackVideo)
  }
}
```

## 🔍 **Debugging Steps**

### **Step 1: Open Browser Console**
1. **Press F12** or **Right-click → Inspect**
2. **Go to Console tab**
3. **Look for detailed logs** with emojis

### **Step 2: Check API Responses**
```javascript
// Look for these log patterns:
🔍 Extracting playlist ID from URL: [URL]
📚 Processing as playlist
🎯 Extracted playlist ID: [ID]
🔄 Fetching playlist data from YouTube API...
📊 Playlist API Response: [Data]
🎬 Raw video IDs found: [IDs]
✅ Valid video IDs: [IDs]
❌ Invalid video IDs: [IDs]
```

### **Step 3: Monitor Error Messages**
```javascript
// Error patterns to look for:
❌ No video items found in response
❌ Failed to fetch video [ID]: [Error]
⚠️ Added fallback data for failed video
```

## 🛠 **Enhanced Error Handling Features**

### **1. Comprehensive Logging**
- **URL Processing**: See exactly what URLs are processed
- **API Calls**: Monitor all YouTube API requests
- **Response Data**: View full API responses
- **Error Details**: Specific error codes and messages

### **2. Graceful Fallbacks**
- **Failed Videos**: Continue processing other videos
- **Fallback Data**: Provide meaningful placeholder content
- **Partial Success**: Add available videos to library
- **User Feedback**: Clear error messages

### **3. Rate Limiting Protection**
- **Sequential Processing**: Avoid overwhelming API
- **Request Delays**: 100ms between video requests
- **Quota Monitoring**: Track API usage
- **Error Recovery**: Handle temporary failures

## 📱 **Testing Your Fixed App**

### **1. Test Single Video**
```bash
# Use a known working video
https://www.youtube.com/watch?v=dQw4w9WgXcQ
```

**Expected Console Output:**
```
🚀 Adding video/playlist: [URL]
📹 Processing as single video
🎬 Extracted video ID: dQw4w9WgXcQ
🔄 Fetching video data from YouTube API...
✅ Video data extracted: { title: "...", channel: "..." }
🎉 Final video data: { ... }
✅ Single video processed: { ... }
💾 Saving 1 videos to library
```

### **2. Test Playlist**
```bash
# Use a public playlist URL
https://www.youtube.com/playlist?list=[PLAYLIST_ID]
```

**Expected Console Output:**
```
🚀 Adding video/playlist: [URL]
📚 Processing as playlist
🎯 Extracted playlist ID: [ID]
🔄 Fetching playlist data from YouTube API...
✅ Playlist info extracted: { title: "...", channel: "..." }
🔄 Fetching detailed data for X videos...
📹 Fetching video 1/X: [VIDEO_ID]
✅ Successfully fetched video 1: [TITLE]
⚠️ Added fallback data for failed video 2
✅ Playlist processed: X videos
💾 Saving X videos to library
```

## 🔑 **API Key Troubleshooting**

### **1. Verify API Key**
- **Check configuration**: `config/youtube.ts`
- **Test API calls**: Use browser console
- **Monitor quota**: Google Cloud Console

### **2. Common API Issues**
- **Quota Exceeded**: 10,000 units/day limit
- **Invalid Key**: Check key format and permissions
- **API Disabled**: Ensure YouTube Data API v3 is enabled
- **Billing**: Check if billing is required

### **3. API Response Codes**
```javascript
200: Success
400: Bad Request (Invalid API key)
403: Forbidden (Quota exceeded, private content)
404: Not Found (Content doesn't exist)
429: Too Many Requests (Rate limited)
500: Internal Server Error
```

## 🚀 **Best Practices**

### **1. URL Formats**
```bash
# ✅ Valid video URLs
https://www.youtube.com/watch?v=VIDEO_ID
https://youtu.be/VIDEO_ID
https://www.youtube.com/embed/VIDEO_ID

# ✅ Valid playlist URLs
https://www.youtube.com/playlist?list=PLAYLIST_ID
https://www.youtube.com/watch?v=VIDEO_ID&list=PLAYLIST_ID
```

### **2. Error Prevention**
- **Use public content**: Private videos/playlists won't work
- **Check content availability**: Ensure content exists
- **Monitor API usage**: Stay within quota limits
- **Test with known content**: Use verified working URLs

### **3. Performance Optimization**
- **Sequential processing**: Avoid rate limiting
- **Fallback handling**: Continue on partial failures
- **User feedback**: Show progress and errors
- **Graceful degradation**: Work with available data

## 📞 **Getting Help**

### **1. Console Logs**
- **Copy all console output** when reporting issues
- **Include error messages** with full context
- **Note the steps** that led to the error

### **2. API Testing**
- **Test API key** with simple requests
- **Verify content** exists in browser
- **Check API quota** in Google Cloud Console

### **3. Common Solutions**
- **Refresh page**: Clear cached errors
- **Check URL format**: Ensure proper YouTube URLs
- **Verify content privacy**: Must be public
- **Monitor API quota**: Stay within limits

---

## 🎉 **Your App is Now Enhanced!**

With the improved error handling:
- ✅ **Better error messages** with specific details
- ✅ **Graceful fallbacks** for failed videos
- ✅ **Comprehensive logging** for debugging
- ✅ **Partial success** handling for playlists
- ✅ **Rate limiting protection** for API calls

**Try adding videos/playlists now - the enhanced error handling will provide much better feedback and continue working even when some content fails!** 🚀
