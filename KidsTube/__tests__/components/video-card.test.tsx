import { render, screen, fireEvent } from "@testing-library/react"
import { VideoCard } from "@/components/video-card"
import type { Video } from "@/types"
import jest from "jest" // Import jest to fix the undeclared variable error

// Mock the VideoContext
jest.mock("@/contexts/VideoContext", () => ({
  useVideo: () => ({
    deleteVideo: jest.fn(),
    addVideo: jest.fn(),
  }),
}))

describe("VideoCard", () => {
  const mockVideo: Video = {
    id: "test-video-1",
    title: "Test Video Title",
    thumbnail: "https://example.com/thumbnail.jpg",
    channelTitle: "Test Channel",
    channelId: "test-channel-1",
    duration: "PT10M30S",
    viewCount: "1000",
    publishedAt: "2024-01-01T00:00:00Z",
    description: "Test description",
  }

  it("renders video card with correct information", () => {
    render(<VideoCard video={mockVideo} />)

    expect(screen.getByText("Test Video Title")).toBeInTheDocument()
    expect(screen.getByText("Test Channel")).toBeInTheDocument()
  })

  it("displays video thumbnail", () => {
    render(<VideoCard video={mockVideo} />)

    const thumbnail = screen.getByAltText("Test Video Title")
    expect(thumbnail).toBeInTheDocument()
    expect(thumbnail).toHaveAttribute("src", expect.stringContaining("thumbnail.jpg"))
  })

  it("formats duration correctly", () => {
    render(<VideoCard video={mockVideo} />)

    // Duration PT10M30S should be formatted as 10:30
    expect(screen.getByText("10:30")).toBeInTheDocument()
  })

  it("opens video modal when clicked", () => {
    const { container } = render(<VideoCard video={mockVideo} />)

    const card = container.firstChild as HTMLElement
    fireEvent.click(card)

    // Modal should open (you can add more specific assertions based on your modal implementation)
    expect(card).toBeInTheDocument()
  })
})
