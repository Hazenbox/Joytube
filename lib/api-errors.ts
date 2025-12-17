import { NextResponse } from "next/server"

export interface ApiError {
  error: string
  details?: unknown
  statusCode: number
}

export class ApiErrorResponse extends Error {
  statusCode: number
  details?: unknown

  constructor(message: string, statusCode: number, details?: unknown) {
    super(message)
    this.name = "ApiErrorResponse"
    this.statusCode = statusCode
    this.details = details
  }
}

/**
 * Creates a standardized error response
 */
export function createErrorResponse(
  error: string,
  statusCode: number,
  details?: unknown
): NextResponse<ApiError> {
  const responseBody: ApiError = {
    error,
    statusCode,
  }
  if (details) {
    responseBody.details = details
  }
  return NextResponse.json(responseBody, { status: statusCode })
}

/**
 * Handles API errors and returns standardized responses
 */
export function handleApiError(error: unknown): NextResponse<ApiError> {
  // Handle known API error responses
  if (error instanceof ApiErrorResponse) {
    return createErrorResponse(error.message, error.statusCode, error.details)
  }

  // Handle network/connection errors
  if (error instanceof Error) {
    if (error.name === "AbortError") {
      return createErrorResponse(
        "Connection timeout. Please check your internet connection and try again.",
        408
      )
    }

    if (error.message?.includes("fetch") || error.message?.includes("network")) {
      return createErrorResponse(
        "Connection failed. Please check your internet connection and try again.",
        503
      )
    }
  }

  // Handle unknown errors
  console.error("Unhandled API error:", error)
  return createErrorResponse(
    "Internal server error",
    500,
    error instanceof Error ? error.message : "Unknown error"
  )
}

/**
 * Validates API key configuration
 */
export function validateApiKey(apiKey: string | undefined): void {
  if (!apiKey) {
    throw new ApiErrorResponse(
      "YouTube API key not configured. Please set YOUTUBE_API_KEY environment variable.",
      503
    )
  }
}

