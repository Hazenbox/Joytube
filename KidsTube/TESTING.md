# Testing Guide

This document provides guidelines for testing the KidsTube application.

## Test Infrastructure

The project uses the following testing tools:

- **Jest**: JavaScript testing framework
- **React Testing Library**: Testing utilities for React components
- **@testing-library/jest-dom**: Custom Jest matchers for DOM assertions
- **@testing-library/user-event**: User interaction simulation

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode (useful during development)
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

## Test Structure

Tests are organized in the `__tests__` directory, mirroring the source code structure:

```
__tests__/
├── components/       # Component tests
├── contexts/         # Context/state management tests
├── utils/           # Utility function tests
└── integration/     # Integration tests (future)
```

## Writing Tests

### Component Tests

Component tests should verify:
- Rendering with correct props
- User interactions (clicks, inputs, etc.)
- Conditional rendering
- Accessibility

Example:
```tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { MyComponent } from '@/components/my-component'

describe('MyComponent', () => {
  it('renders correctly', () => {
    render(<MyComponent title="Test" />)
    expect(screen.getByText('Test')).toBeInTheDocument()
  })

  it('handles click events', () => {
    const handleClick = jest.fn()
    render(<MyComponent onClick={handleClick} />)
    
    fireEvent.click(screen.getByRole('button'))
    expect(handleClick).toHaveBeenCalledTimes(1)
  })
})
```

### Utility Function Tests

Utility tests should verify:
- Correct output for various inputs
- Edge cases and error handling
- Type safety

Example:
```tsx
import { formatDuration } from '@/utils/youtube-api'

describe('formatDuration', () => {
  it('formats duration correctly', () => {
    expect(formatDuration('PT10M30S')).toBe('10:30')
  })

  it('handles invalid input', () => {
    expect(formatDuration('INVALID')).toBe('0:00')
  })
})
```

### Context Tests

Context tests should verify:
- Initial state
- State updates
- Side effects (localStorage, API calls)

## Test Coverage Goals

Aim for the following coverage targets:
- **Statements**: 80%+
- **Branches**: 75%+
- **Functions**: 80%+
- **Lines**: 80%+

## Mocking

### Next.js Router
The router is automatically mocked in `jest.setup.js`.

### API Calls
Mock API calls in individual tests:
```tsx
jest.mock('@/utils/youtube-api', () => ({
  fetchVideos: jest.fn().mockResolvedValue([]),
}))
```

### localStorage
localStorage is mocked in context tests. Use the mock for testing persistence.

## Best Practices

1. **Test behavior, not implementation**: Focus on what the component does, not how it does it
2. **Use semantic queries**: Prefer `getByRole`, `getByLabelText` over `getByTestId`
3. **Keep tests simple**: One assertion per test when possible
4. **Use descriptive test names**: Clearly state what is being tested
5. **Clean up after tests**: Use `beforeEach` and `afterEach` for setup/teardown
6. **Mock external dependencies**: Don't make real API calls in tests
7. **Test edge cases**: Include tests for error states and boundary conditions

## Future Improvements

- Add E2E tests with Playwright
- Add visual regression tests
- Increase test coverage to 90%+
- Add performance tests
- Add accessibility tests with axe-core
