# Testing Guide

This project uses **Vitest** for testing, which provides excellent integration with Vite and React.

## Test File Organization

We follow the **co-located testing** approach, placing test files next to the components/utilities they test:

```
src/
├── components/
│   ├── DropdownMenu.jsx
│   └── DropdownMenu.test.jsx
├── utils/
│   ├── areas.js
│   ├── areas.test.js
│   ├── perimeters.js
│   └── perimeters.test.js
├── App.jsx
└── App.test.jsx
```

## Available Test Scripts

```bash
# Run tests once
npm run test:run

# Run tests in watch mode (recommended for development)
npm run test:watch

# Run tests with UI
npm run test:ui

# Generate coverage report
npm run test:coverage

# Run tests (interactive mode)
npm test
```

## Writing Tests

### Component Tests

Use React Testing Library for component testing:

```jsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import MyComponent from './MyComponent'

describe('MyComponent', () => {
  it('renders correctly', () => {
    render(<MyComponent />)
    expect(screen.getByText('Hello')).toBeInTheDocument()
  })

  it('handles user interactions', async () => {
    const user = userEvent.setup()
    render(<MyComponent />)
    
    const button = screen.getByRole('button')
    await user.click(button)
    
    expect(screen.getByText('Clicked!')).toBeInTheDocument()
  })
})
```

### Utility Function Tests

For pure functions, use simple assertions:

```jsx
import { describe, it, expect } from 'vitest'
import { add } from './math'

describe('add function', () => {
  it('adds two numbers correctly', () => {
    expect(add(2, 3)).toBe(5)
  })

  it('handles negative numbers', () => {
    expect(add(-1, 1)).toBe(0)
  })
})
```

## Testing Best Practices

1. **Test behavior, not implementation** - Focus on what the component does, not how it does it
2. **Use semantic queries** - Prefer `getByRole`, `getByLabelText` over `getByTestId`
3. **Test accessibility** - Ensure ARIA attributes and keyboard navigation work
4. **Mock external dependencies** - Use `vi.fn()` for functions and `vi.mock()` for modules
5. **Test edge cases** - Include tests for empty states, error conditions, and boundary values

## Coverage

Run `npm run test:coverage` to generate a coverage report. The report will show:
- Line coverage
- Branch coverage
- Function coverage
- Statement coverage

## Debugging Tests

### Using console.log
```jsx
it('debug test', () => {
  const { debug } = render(<MyComponent />)
  debug() // Prints the rendered HTML
})
```

### Using screen.debug()
```jsx
it('debug specific element', () => {
  render(<MyComponent />)
  screen.debug(screen.getByRole('button'))
})
```

### Running Specific Tests
```bash
# Run tests matching a pattern
npm test -- --grep "button click"

# Run tests in a specific file
npm test -- DropdownMenu.test.jsx
```

## Common Testing Patterns

### Testing Async Operations
```jsx
it('loads data', async () => {
  render(<DataComponent />)
  
  await waitFor(() => {
    expect(screen.getByText('Data loaded')).toBeInTheDocument()
  })
})
```

### Testing Event Handlers
```jsx
it('calls onSelect when clicked', () => {
  const handleSelect = vi.fn()
  render(<MyComponent onSelect={handleSelect} />)
  
  fireEvent.click(screen.getByRole('button'))
  
  expect(handleSelect).toHaveBeenCalledTimes(1)
})
```

### Testing Form Submissions
```jsx
it('submits form data', async () => {
  const user = userEvent.setup()
  const handleSubmit = vi.fn()
  
  render(<Form onSubmit={handleSubmit} />)
  
  await user.type(screen.getByLabelText('Name'), 'John')
  await user.click(screen.getByRole('button', { name: 'Submit' }))
  
  expect(handleSubmit).toHaveBeenCalledWith({ name: 'John' })
})
```

## Troubleshooting

### Common Issues

1. **Tests not running** - Make sure you're in the correct directory and have installed dependencies
2. **Import errors** - Check that file paths are correct and components are properly exported
3. **Async test failures** - Use `waitFor` or `findBy` queries for async operations
4. **Mock not working** - Ensure mocks are set up before rendering components

### Getting Help

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Jest DOM Matchers](https://github.com/testing-library/jest-dom)
