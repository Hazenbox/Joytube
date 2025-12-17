/**
 * API Rate Limiter
 * Queues API requests and processes them at a controlled rate
 * to prevent hitting YouTube API quota limits
 */
class RateLimiter {
  private queue: Array<() => Promise<any>> = []
  private processing = false
  private requestsPerSecond = 10
  private lastRequestTime = 0

  /**
   * Add a request to the queue
   * @param fn Function that returns a Promise
   * @returns Promise that resolves with the function's result
   */
  async add<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queue.push(async () => {
        try {
          const result = await fn()
          resolve(result)
        } catch (error) {
          reject(error)
        }
      })
      this.process()
    })
  }

  private async process() {
    if (this.processing || this.queue.length === 0) return

    this.processing = true

    while (this.queue.length > 0) {
      const now = Date.now()
      const timeSinceLastRequest = now - this.lastRequestTime
      const minDelay = 1000 / this.requestsPerSecond

      if (timeSinceLastRequest < minDelay) {
        await new Promise((resolve) => setTimeout(resolve, minDelay - timeSinceLastRequest))
      }

      const fn = this.queue.shift()
      if (fn) {
        this.lastRequestTime = Date.now()
        await fn()
      }
    }

    this.processing = false
  }

  /**
   * Get current queue length
   */
  getQueueLength(): number {
    return this.queue.length
  }

  /**
   * Clear the queue
   */
  clear(): void {
    this.queue = []
  }
}

export const apiRateLimiter = new RateLimiter()
