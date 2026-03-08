import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { WelcomeBanner, isNewUser } from './welcome-banner'

// ─── isNewUser helper ─────────────────────────────────────────────────────────

describe('isNewUser', () => {
  it('returns true when createdAt is less than 24 hours ago', () => {
    const now = new Date()
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000).toISOString()
    expect(isNewUser(oneHourAgo, now)).toBe(true)
  })

  it('returns false when createdAt is more than 24 hours ago', () => {
    const now = new Date()
    const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString()
    expect(isNewUser(twoDaysAgo, now)).toBe(false)
  })

  it('returns false when createdAt is exactly 24 hours ago', () => {
    const now = new Date()
    const exactly24h = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString()
    expect(isNewUser(exactly24h, now)).toBe(false)
  })

  it('returns false when createdAt is undefined', () => {
    expect(isNewUser(undefined)).toBe(false)
  })
})

// ─── WelcomeBanner component ──────────────────────────────────────────────────

function recentCreatedAt(): string {
  return new Date(Date.now() - 30 * 60 * 1000).toISOString() // 30 min ago
}

function oldCreatedAt(): string {
  return new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString() // 2 days ago
}

describe('WelcomeBanner', () => {
  describe('when user is new (< 24h)', () => {
    it('renders the banner title', () => {
      render(<WelcomeBanner createdAt={recentCreatedAt()} />)
      expect(screen.getByText('¡Tu estudio está listo! 🍸')).toBeInTheDocument()
    })

    it('renders the description', () => {
      render(<WelcomeBanner createdAt={recentCreatedAt()} />)
      expect(
        screen.getByText(/Empezá sumando a tus artistas/),
      ).toBeInTheDocument()
    })

    it('renders the CTA button', () => {
      render(<WelcomeBanner createdAt={recentCreatedAt()} />)
      expect(screen.getByText('Invitar a mi primer artista')).toBeInTheDocument()
    })

    it('renders the close button with accessible label', () => {
      render(<WelcomeBanner createdAt={recentCreatedAt()} />)
      expect(
        screen.getByRole('button', { name: 'Cerrar banner de bienvenida' }),
      ).toBeInTheDocument()
    })

    it('renders with role="banner"', () => {
      render(<WelcomeBanner createdAt={recentCreatedAt()} />)
      expect(screen.getByRole('banner')).toBeInTheDocument()
    })

    it('dismisses the banner when close button is clicked', () => {
      render(<WelcomeBanner createdAt={recentCreatedAt()} />)
      const closeBtn = screen.getByRole('button', { name: 'Cerrar banner de bienvenida' })
      fireEvent.click(closeBtn)
      expect(screen.queryByRole('banner')).not.toBeInTheDocument()
    })
  })

  describe('when user is not new (>= 24h)', () => {
    it('does not render the banner', () => {
      render(<WelcomeBanner createdAt={oldCreatedAt()} />)
      expect(screen.queryByRole('banner')).not.toBeInTheDocument()
    })
  })

  describe('when createdAt is not provided', () => {
    it('does not render the banner', () => {
      render(<WelcomeBanner />)
      expect(screen.queryByRole('banner')).not.toBeInTheDocument()
    })
  })
})
