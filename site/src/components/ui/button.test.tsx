import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { Button } from './button'

describe('Button', () => {
  describe('rendering', () => {
    it('renders children correctly', () => {
      render(<Button>Click me</Button>)
      expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument()
    })

    it('renders as a button element', () => {
      render(<Button>Test</Button>)
      expect(screen.getByRole('button')).toBeInTheDocument()
    })
  })

  describe('variants', () => {
    it('applies primary variant classes by default', () => {
      render(<Button>Primary</Button>)
      const btn = screen.getByRole('button')
      expect(btn.className).toContain('bg-amber-500')
      expect(btn.className).toContain('text-black')
    })

    it('applies secondary variant classes', () => {
      render(<Button variant="secondary">Secondary</Button>)
      const btn = screen.getByRole('button')
      expect(btn.className).toContain('border-amber-500')
      expect(btn.className).toContain('text-amber-500')
    })

    it('applies ghost variant classes', () => {
      render(<Button variant="ghost">Ghost</Button>)
      const btn = screen.getByRole('button')
      expect(btn.className).toContain('text-white/70')
    })
  })

  describe('sizes', () => {
    it('applies md size classes by default', () => {
      render(<Button>Default size</Button>)
      const btn = screen.getByRole('button')
      expect(btn.className).toContain('px-6')
      expect(btn.className).toContain('py-3')
      expect(btn.className).toContain('text-base')
    })

    it('applies sm size classes', () => {
      render(<Button size="sm">Small</Button>)
      const btn = screen.getByRole('button')
      expect(btn.className).toContain('px-4')
      expect(btn.className).toContain('py-2')
      expect(btn.className).toContain('text-sm')
    })

    it('applies lg size classes', () => {
      render(<Button size="lg">Large</Button>)
      const btn = screen.getByRole('button')
      expect(btn.className).toContain('px-8')
      expect(btn.className).toContain('py-4')
      expect(btn.className).toContain('text-lg')
    })
  })

  describe('accessibility', () => {
    it('is focusable by default', () => {
      render(<Button>Focusable</Button>)
      const btn = screen.getByRole('button')
      btn.focus()
      expect(btn).toHaveFocus()
    })

    it('is disabled when disabled prop is passed', () => {
      render(<Button disabled>Disabled</Button>)
      expect(screen.getByRole('button')).toBeDisabled()
    })

    it('has disabled styles when disabled', () => {
      render(<Button disabled>Disabled</Button>)
      expect(screen.getByRole('button').className).toContain('disabled:opacity-50')
    })

    it('supports aria-label', () => {
      render(<Button aria-label="Close dialog">×</Button>)
      expect(screen.getByRole('button', { name: 'Close dialog' })).toBeInTheDocument()
    })
  })

  describe('interactions', () => {
    it('calls onClick handler when clicked', async () => {
      const handleClick = vi.fn()
      render(<Button onClick={handleClick}>Click</Button>)
      await userEvent.click(screen.getByRole('button'))
      expect(handleClick).toHaveBeenCalledTimes(1)
    })

    it('does not call onClick when disabled', async () => {
      const handleClick = vi.fn()
      render(<Button disabled onClick={handleClick}>Disabled</Button>)
      await userEvent.click(screen.getByRole('button'))
      expect(handleClick).not.toHaveBeenCalled()
    })
  })

  describe('custom className', () => {
    it('merges custom className with base classes', () => {
      render(<Button className="extra-class">Styled</Button>)
      const btn = screen.getByRole('button')
      expect(btn.className).toContain('extra-class')
      expect(btn.className).toContain('bg-amber-500')
    })
  })

  describe('native button props', () => {
    it('forwards type prop to button element', () => {
      render(<Button type="submit">Submit</Button>)
      expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
    })

    it('forwards data attributes', () => {
      render(<Button data-testid="my-btn">Test</Button>)
      expect(screen.getByTestId('my-btn')).toBeInTheDocument()
    })
  })
})
