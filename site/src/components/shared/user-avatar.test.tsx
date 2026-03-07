import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { UserAvatar, getInitials, getAvatarColor } from './user-avatar'

// ─── getInitials ──────────────────────────────────────────────────────────────

describe('getInitials', () => {
  it('returns first + last initials for a full name', () => {
    expect(getInitials('Ana Torres')).toBe('AT')
  })

  it('returns first + last initials for multi-word names', () => {
    expect(getInitials('Juan Carlos García')).toBe('JG')
  })

  it('returns a single initial for a single-word name', () => {
    expect(getInitials('Ana')).toBe('A')
  })

  it('trims surrounding whitespace', () => {
    expect(getInitials('  Ana  Torres  ')).toBe('AT')
  })

  it('uppercases the initials', () => {
    expect(getInitials('ana torres')).toBe('AT')
  })

  it('returns ? for an empty string', () => {
    expect(getInitials('')).toBe('?')
  })

  it('returns ? for a whitespace-only string', () => {
    expect(getInitials('   ')).toBe('?')
  })
})

// ─── getAvatarColor ───────────────────────────────────────────────────────────

describe('getAvatarColor', () => {
  it('returns a bg-* Tailwind class', () => {
    expect(getAvatarColor('Ana')).toMatch(/^bg-/)
  })

  it('is deterministic — same name always returns the same color', () => {
    expect(getAvatarColor('Beatriz')).toBe(getAvatarColor('Beatriz'))
  })

  it('different first characters can produce different colors', () => {
    // A=65 → 65%6=5 → emerald; B=66 → 66%6=0 → orange
    expect(getAvatarColor('Ana')).not.toBe(getAvatarColor('Beatriz'))
  })

  it('handles an empty string without throwing', () => {
    expect(() => getAvatarColor('')).not.toThrow()
  })

  it('returns a non-empty string for any single character', () => {
    expect(getAvatarColor('Z').length).toBeGreaterThan(0)
  })
})

// ─── UserAvatar component ─────────────────────────────────────────────────────

describe('UserAvatar', () => {
  it('renders the correct initials', () => {
    render(<UserAvatar fullName="Ana Torres" />)
    expect(screen.getByText('AT')).toBeInTheDocument()
  })

  it('has an aria-label containing the full name', () => {
    render(<UserAvatar fullName="Ana Torres" />)
    expect(screen.getByLabelText('Avatar de Ana Torres')).toBeInTheDocument()
  })

  it('applies sm size classes', () => {
    const { container } = render(<UserAvatar fullName="Ana" size="sm" />)
    expect(container.firstChild).toHaveClass('w-8', 'h-8')
  })

  it('applies md size classes by default', () => {
    const { container } = render(<UserAvatar fullName="Ana" />)
    expect(container.firstChild).toHaveClass('w-10', 'h-10')
  })

  it('applies lg size classes', () => {
    const { container } = render(<UserAvatar fullName="Ana" size="lg" />)
    expect(container.firstChild).toHaveClass('w-12', 'h-12')
  })

  it('forwards additional className', () => {
    const { container } = render(<UserAvatar fullName="Ana" className="ring-2" />)
    expect(container.firstChild).toHaveClass('ring-2')
  })

  it('renders as a <span> element', () => {
    const { container } = render(<UserAvatar fullName="Ana" />)
    expect(container.firstChild?.nodeName).toBe('SPAN')
  })

  it('always applies the rounded-full class', () => {
    const { container } = render(<UserAvatar fullName="Ana" />)
    expect(container.firstChild).toHaveClass('rounded-full')
  })

  it('applies a bg-* color class', () => {
    const { container } = render(<UserAvatar fullName="Ana" />)
    const el = container.firstChild as HTMLElement
    const hasBgClass = Array.from(el.classList).some((c) => c.startsWith('bg-'))
    expect(hasBgClass).toBe(true)
  })
})
