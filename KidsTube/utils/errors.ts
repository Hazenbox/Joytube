// Custom error classes for the application

export class YouTubeAPIError extends Error {
  constructor(
    message: string,
    public code?: string,
    public statusCode?: number,
  ) {
    super(message)
    this.name = "YouTubeAPIError"
  }
}
