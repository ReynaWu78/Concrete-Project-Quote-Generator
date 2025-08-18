import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import DropdownMenu from './DropdownMenu'

describe('DropdownMenu', () => {
  const mockItems = [
    { label: 'Option 1', onSelect: vi.fn() },
    { label: 'Option 2', onSelect: vi.fn() },
    { label: 'External Link', href: 'https://example.com' }
  ]

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders with default props', () => {
    render(<DropdownMenu />)
    
    expect(screen.getByRole('button', { name: /menu/i })).toBeInTheDocument()
    expect(screen.getByText('Menu ▾')).toBeInTheDocument()
  })

  it('renders with custom button label', () => {
    render(<DropdownMenu buttonLabel="Custom Menu" />)
    
    expect(screen.getByRole('button', { name: /custom menu/i })).toBeInTheDocument()
    expect(screen.getByText('Custom Menu ▾')).toBeInTheDocument()
  })

  it('shows dropdown when button is clicked', async () => {
    const user = userEvent.setup()
    render(<DropdownMenu items={mockItems} />)
    
    const button = screen.getByRole('button')
    await user.click(button)
    
    expect(screen.getByRole('menu')).toBeInTheDocument()
    expect(screen.getByText('Option 1')).toBeInTheDocument()
    expect(screen.getByText('Option 2')).toBeInTheDocument()
    expect(screen.getByText('External Link')).toBeInTheDocument()
  })

  it('hides dropdown when clicking outside', async () => {
    const user = userEvent.setup()
    render(<DropdownMenu items={mockItems} />)
    
    const button = screen.getByRole('button')
    await user.click(button)
    
    expect(screen.getByRole('menu')).toBeInTheDocument()
    
    // Click outside
    fireEvent.click(document.body)
    
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('calls onSelect when menu item is clicked', async () => {
    const user = userEvent.setup()
    render(<DropdownMenu items={mockItems} />)
    
    const button = screen.getByRole('button')
    await user.click(button)
    
    const option1 = screen.getByText('Option 1')
    await user.click(option1)
    
    expect(mockItems[0].onSelect).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('navigates with arrow keys', async () => {
    const user = userEvent.setup()
    render(<DropdownMenu items={mockItems} />)
    
    const button = screen.getByRole('button')
    await user.click(button)
    
    // Focus the menu first
    const menu = screen.getByRole('menu')
    menu.focus()
    
    // Press Arrow Down - should move to second item
    await user.keyboard('{ArrowDown}')
    const option2 = screen.getByText('Option 2')
    expect(option2).toHaveAttribute('tabIndex', '0')
    
    // Press Arrow Up - should move back to first item
    await user.keyboard('{ArrowUp}')
    const option1 = screen.getByText('Option 1')
    expect(option1).toHaveAttribute('tabIndex', '0')
  })

  it('navigates to first and last items with Home and End keys', async () => {
    const user = userEvent.setup()
    render(<DropdownMenu items={mockItems} />)
    
    const button = screen.getByRole('button')
    await user.click(button)
    
    const menu = screen.getByRole('menu')
    menu.focus()
    
    // Press End to go to last item
    await user.keyboard('{End}')
    const externalLink = screen.getByText('External Link')
    expect(externalLink).toHaveAttribute('tabIndex', '0')
    
    // Press Home to go to first item
    await user.keyboard('{Home}')
    const option1 = screen.getByText('Option 1')
    expect(option1).toHaveAttribute('tabIndex', '0')
  })

  it('activates item with Enter key', async () => {
    const user = userEvent.setup()
    render(<DropdownMenu items={mockItems} />)
    
    const button = screen.getByRole('button')
    await user.click(button)
    
    const menu = screen.getByRole('menu')
    menu.focus()
    
    // Press Enter to activate first item
    await user.keyboard('{Enter}')
    
    expect(mockItems[0].onSelect).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('closes dropdown with Escape key', async () => {
    const user = userEvent.setup()
    render(<DropdownMenu items={mockItems} />)
    
    const button = screen.getByRole('button')
    await user.click(button)
    
    expect(screen.getByRole('menu')).toBeInTheDocument()
    
    // Press Escape
    await user.keyboard('{Escape}')
    
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(button).toHaveFocus()
  })

  it('handles mouse hover to change active index', async () => {
    const user = userEvent.setup()
    render(<DropdownMenu items={mockItems} />)
    
    const button = screen.getByRole('button')
    await user.click(button)
    
    const option2 = screen.getByText('Option 2')
    await user.hover(option2)
    
    // The second item should now be active (have tabIndex 0)
    expect(option2).toHaveAttribute('tabIndex', '0')
  })

  it('renders external links correctly', async () => {
    const user = userEvent.setup()
    render(<DropdownMenu items={mockItems} />)
    
    const button = screen.getByRole('button')
    await user.click(button)
    
    const externalLink = screen.getByText('External Link')
    expect(externalLink.tagName).toBe('A')
    expect(externalLink).toHaveAttribute('href', 'https://example.com')
  })

  it('has proper ARIA attributes', async () => {
    const user = userEvent.setup()
    render(<DropdownMenu buttonLabel="Test Menu" items={mockItems} />)
    
    const button = screen.getByRole('button')
    expect(button).toHaveAttribute('aria-haspopup', 'menu')
    expect(button).toHaveAttribute('aria-expanded', 'false')
    
    await user.click(button)
    
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('menu')).toHaveAttribute('aria-label', 'Test Menu')
    
    const menuItems = screen.getAllByRole('menuitem')
    expect(menuItems).toHaveLength(3)
  })

  it('handles empty items array', () => {
    render(<DropdownMenu items={[]} />)
    
    const button = screen.getByRole('button')
    fireEvent.click(button)
    
    // Should not crash and should show empty menu
    expect(screen.getByRole('menu')).toBeInTheDocument()
    expect(screen.queryByRole('menuitem')).not.toBeInTheDocument()
  })

  it('focuses first menu item when opened', async () => {
    const user = userEvent.setup()
    render(<DropdownMenu items={mockItems} />)
    
    const button = screen.getByRole('button')
    await user.click(button)
    
    await waitFor(() => {
      expect(screen.getByText('Option 1')).toHaveFocus()
    })
  })
})
