# Contributing to JoyTube

Thank you for your interest in contributing to JoyTube! This document provides guidelines and instructions for contributing.

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and help them learn
- Focus on constructive feedback
- Respect different viewpoints and experiences

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm
- YouTube Data API v3 key

### Setup

1. **Fork and clone the repository**
   ```bash
   git clone https://github.com/your-username/Joytube.git
   cd Joytube
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   # Edit .env.local and add your YOUTUBE_API_KEY
   ```

4. **Start development server**
   ```bash
   pnpm dev
   ```

## Development Workflow

### Branch Naming

- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation updates
- `refactor/description` - Code refactoring
- `test/description` - Test additions/updates

### Commit Messages

Follow conventional commits:

- `feat: add new feature`
- `fix: resolve bug`
- `docs: update documentation`
- `refactor: restructure code`
- `test: add tests`
- `chore: maintenance tasks`

### Code Style

- **TypeScript**: Strict mode enabled
- **Formatting**: Use Prettier (if configured)
- **Linting**: Follow ESLint rules
- **Components**: Functional components with TypeScript
- **Naming**: camelCase for variables, PascalCase for components

### Testing

1. **Run tests**
   ```bash
   pnpm test
   ```

2. **Run tests in watch mode**
   ```bash
   pnpm test:watch
   ```

3. **Check coverage**
   ```bash
   pnpm test:coverage
   ```

4. **Write tests for new features**
   - Unit tests for utilities
   - Component tests for UI
   - Integration tests for flows
   - API route tests

### Code Review Process

1. **Create a Pull Request**
   - Provide clear description
   - Reference related issues
   - Include screenshots for UI changes

2. **Review Checklist**
   - [ ] Code follows style guidelines
   - [ ] Tests pass
   - [ ] Tests added for new features
   - [ ] Documentation updated
   - [ ] No console errors
   - [ ] TypeScript compiles without errors

3. **Address Feedback**
   - Respond to comments
   - Make requested changes
   - Update PR description if needed

## Project Structure

```
Joytube/
├── app/              # Next.js App Router pages
├── components/       # React components
│   ├── tabs/        # Tab components
│   └── ui/          # Reusable UI components
├── contexts/        # React Context providers
├── hooks/           # Custom React hooks
├── lib/             # Utility libraries
├── utils/           # Utility functions
├── __tests__/       # Test files
└── docs/            # Documentation
```

## Areas for Contribution

### High Priority

- **Performance**: Bundle size optimization, code splitting
- **Testing**: Increase test coverage
- **Accessibility**: Improve a11y features
- **Documentation**: Expand docs

### Feature Ideas

- Dark/light theme toggle
- Playlist management improvements
- Advanced filtering options
- Export/import enhancements
- Offline support improvements

### Bug Fixes

- Check GitHub Issues for reported bugs
- Test edge cases
- Improve error handling

## Development Guidelines

### Adding New Features

1. **Plan the feature**
   - Create an issue describing the feature
   - Get feedback before starting

2. **Implement**
   - Create a feature branch
   - Write tests alongside code
   - Follow existing patterns

3. **Test**
   - Manual testing
   - Automated tests
   - Edge cases

4. **Document**
   - Update README if needed
   - Add component documentation
   - Update API docs if applicable

### Fixing Bugs

1. **Reproduce the bug**
   - Create a test case that fails
   - Document steps to reproduce

2. **Fix**
   - Write a test that passes
   - Fix the code
   - Ensure all tests pass

3. **Verify**
   - Test the fix manually
   - Check related functionality

### Writing Tests

- **Unit Tests**: Test individual functions/components
- **Integration Tests**: Test component interactions
- **API Tests**: Test API routes
- **E2E Tests**: Test complete user flows (if applicable)

### Documentation

- **Code Comments**: Explain complex logic
- **Component Docs**: Document props and usage
- **API Docs**: Document endpoints
- **README**: Keep updated with setup instructions

## Questions?

- Open an issue for questions
- Check existing documentation
- Review existing code for patterns

## License

By contributing, you agree that your contributions will be licensed under the same license as the project.

Thank you for contributing to JoyTube! 🎉

