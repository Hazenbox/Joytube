# Component Documentation

## Overview

This document provides an overview of the main components in the JoyTube application.

## Core Components

### ErrorBoundary

Error boundary component that catches React errors and displays a user-friendly error message.

**Location**: `components/error-boundary.tsx`

**Props**:
- `children`: React.ReactNode - Child components to wrap
- `fallback?`: React.ReactNode - Custom error UI (optional)

**Usage**:
```tsx
<ErrorBoundary>
  <YourComponent />
</ErrorBoundary>
```

---

### PinUnlock

PIN unlock component for library protection.

**Location**: `components/pin-unlock.tsx`

**Props**:
- `onUnlock`: () => void - Callback when PIN is successfully entered
- `isVisible`: boolean - Controls visibility

**Features**:
- 4-digit PIN entry
- Biometric authentication support
- Auto-lock functionality
- PIN setup flow

---

### VideoCard

Displays a video card with thumbnail, title, channel, and metadata.

**Location**: `components/video-card.tsx`

**Props**:
- `video`: Video - Video object with all metadata

**Features**:
- Thumbnail display with fallback
- Duration badge
- Channel information
- Click to navigate to video

---

### VideoModal

Modal for adding videos, playlists, or channels.

**Location**: `components/video-modal.tsx`

**Props**:
- `isOpen`: boolean
- `onClose`: () => void
- `contentType`: "video" | "playlist" | "channel" | "shorts"

**Features**:
- Multiple content type support
- URL input validation
- Bulk video addition

---

## Tab Components

### HomeTab

Main home tab displaying all content.

**Location**: `components/tabs/home-tab.tsx`

**Features**:
- Filter chips (All, Today, Continue watching, Unwatched)
- Infinite scroll pagination
- Content statistics

---

### LibraryTab

Library tab with PIN protection.

**Location**: `components/tabs/library-tab.tsx`

**Props**:
- `onUnlockStateChange?`: (unlocked: boolean) => void

**Features**:
- PIN unlock screen
- Library content display
- Content filtering

---

### SettingsTab

Settings and configuration tab.

**Location**: `components/tabs/settings-tab.tsx`

**Features**:
- Tour restart
- PWA installation
- PIN reset
- Library sharing/import

---

### SubscriptionsTab

Subscriptions and channel management.

**Location**: `components/tabs/subscriptions-tab.tsx`

**Features**:
- Channel list
- Unsubscribe functionality
- Channel videos display

---

### ShortsTab

Shorts content display.

**Location**: `components/tabs/shorts-tab.tsx`

**Features**:
- Vertical scrolling
- Shorts-only content
- Full-screen playback

---

## UI Components

All UI components are located in `components/ui/` and follow the shadcn/ui pattern.

### Button

Standardized button component with variants.

**Variants**:
- `default` - Primary button
- `destructive` - Delete/danger actions
- `outline` - Secondary button
- `ghost` - Minimal button
- `link` - Link-style button

**Sizes**:
- `default` - Standard size
- `sm` - Small
- `lg` - Large
- `icon` - Icon-only

**Usage**:
```tsx
<Button variant="default" size="lg">
  Click Me
</Button>
```

---

### Input

Text input component.

**Usage**:
```tsx
<Input
  placeholder="Enter text"
  value={value}
  onChange={(e) => setValue(e.target.value)}
/>
```

---

### Dialog

Modal dialog component.

**Usage**:
```tsx
<Dialog open={isOpen} onOpenChange={setIsOpen}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Title</DialogTitle>
    </DialogHeader>
    Content here
  </DialogContent>
</Dialog>
```

---

## Utility Components

### PinInput

Reusable PIN input component with number pad.

**Location**: `components/pin-input.tsx`

**Props**:
- `pin`: string - Current PIN value
- `error`: string - Error message
- `onDigitClick`: (digit: string) => void
- `onRemove`: () => void
- `onClear`: () => void

---

### PinSetupForm

PIN setup form component.

**Location**: `components/pin-setup-form.tsx`

**Props**:
- `setupPin`: string
- `confirmPin`: string
- `error`: string
- `onSetupPinChange`: (pin: string) => void
- `onConfirmPinChange`: (pin: string) => void
- `onSetup`: () => void
- `onCancel`: () => void

---

### VideoGridSkeleton

Loading skeleton for video grids.

**Location**: `components/ui/video-grid-skeleton.tsx`

**Props**:
- `count?`: number - Number of skeleton items (default: 6)

---

## Component Patterns

### Code Splitting

Large components are lazy-loaded using React.lazy:

```tsx
const HomeTab = lazy(() => import("@/components/tabs/home-tab"))
```

### Error Handling

Components use error boundaries and try-catch for graceful error handling.

### Loading States

All data-fetching components include loading states using skeletons or spinners.

### TypeScript

All components are fully typed with TypeScript interfaces.

