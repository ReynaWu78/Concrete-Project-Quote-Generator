import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import App from './App'

// Mock the alert function
global.alert = vi.fn()

describe('App', () => {
  it('renders without crashing', () => {
    render(<App />)
    expect(screen.getByText('Actions ▾')).toBeInTheDocument()
  })

  it('renders the DropdownMenu component', () => {
    render(<App />)
    
    // Check that the dropdown button is rendered
    const dropdownButton = screen.getByRole('button', { name: /actions/i })
    expect(dropdownButton).toBeInTheDocument()
    
    // Check that the button has proper ARIA attributes
    expect(dropdownButton).toHaveAttribute('aria-haspopup', 'menu')
    expect(dropdownButton).toHaveAttribute('aria-expanded', 'false')
  })

  it('renders with correct styling wrapper', () => {
    render(<App />)
    
    // Check that the main wrapper div has padding
    const wrapperDiv = screen.getByText('Actions ▾').parentElement?.parentElement
    expect(wrapperDiv).toHaveAttribute('style')
    expect(wrapperDiv.getAttribute('style')).toContain('padding: 24px')
  })

  it('contains the expected menu items when opened', async () => {
    const user = userEvent.setup()
    
    render(<App />)
    
    const button = screen.getByRole('button')
    await user.click(button)
    
    // Check that all expected menu items are rendered
    expect(screen.getByText('New file…')).toBeInTheDocument()
    expect(screen.getByText('Open…')).toBeInTheDocument()
    expect(screen.getByText('Docs')).toBeInTheDocument()
  })

  it('has proper menu structure', async () => {
    const user = userEvent.setup()
    
    render(<App />)
    
    const button = screen.getByRole('button')
    await user.click(button)
    
    // Check that the menu has proper role and structure
    const menu = screen.getByRole('menu')
    expect(menu).toBeInTheDocument()
    expect(menu).toHaveAttribute('aria-label', 'Actions')
    
    // Check that menu items have proper roles
    const menuItems = screen.getAllByRole('menuitem')
    expect(menuItems).toHaveLength(3)
  })
})
