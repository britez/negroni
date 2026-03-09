import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ClientCard } from './client-card'
import type { Client } from '@/types/client'

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const BASE_CLIENT: Client = {
  id: '1',
  studioId: 'studio-1',
  fullName: 'Valentina Gómez',
  email: 'vale@gmail.com',
  phone: '+5491112345678',
  medicalNotes: undefined,
  tags: ['nuevo'],
  linkedUserId: 'user-1',
  createdByUserId: 'creator-1',
  createdAt: '2026-03-08T12:00:00Z',
}

const ANONYMOUS_CLIENT: Client = {
  ...BASE_CLIENT,
  id: '2',
  fullName: 'Cliente Anónimo',
  email: undefined,
  phone: undefined,
  tags: [],
  linkedUserId: undefined,
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('ClientCard', () => {
  it('renders client fullName', () => {
    render(<ClientCard client={BASE_CLIENT} />)
    expect(screen.getByText('Valentina Gómez')).toBeInTheDocument()
  })

  it('renders client email when present', () => {
    render(<ClientCard client={BASE_CLIENT} />)
    expect(screen.getByText('vale@gmail.com')).toBeInTheDocument()
  })

  it('renders client phone when present', () => {
    render(<ClientCard client={BASE_CLIENT} />)
    expect(screen.getByText('+5491112345678')).toBeInTheDocument()
  })

  it('renders UserAvatar with client initials', () => {
    render(<ClientCard client={BASE_CLIENT} />)
    // "Valentina Gómez" → "VG"
    expect(screen.getByText('VG')).toBeInTheDocument()
  })

  it('renders tags as chips', () => {
    render(<ClientCard client={BASE_CLIENT} />)
    expect(screen.getByText('nuevo')).toBeInTheDocument()
  })

  it('renders LinkedAccountBadge when linkedUserId is present', () => {
    render(<ClientCard client={BASE_CLIENT} />)
    expect(screen.getByText('Cuenta Negroni vinculada')).toBeInTheDocument()
  })

  it('does not render LinkedAccountBadge when linkedUserId is undefined', () => {
    render(<ClientCard client={ANONYMOUS_CLIENT} />)
    expect(screen.queryByText('Cuenta Negroni vinculada')).not.toBeInTheDocument()
  })

  it('does not render tags section when tags is empty', () => {
    render(<ClientCard client={ANONYMOUS_CLIENT} />)
    // No tag chips
    const chips = document.querySelectorAll('.rounded-full.bg-zinc-800')
    expect(chips.length).toBe(0)
  })

  it('renders the article with accessible label', () => {
    render(<ClientCard client={BASE_CLIENT} />)
    expect(screen.getByRole('article', { name: 'Cliente: Valentina Gómez' })).toBeInTheDocument()
  })

  it('renders a time element with the createdAt date', () => {
    render(<ClientCard client={BASE_CLIENT} />)
    const time = document.querySelector('time')
    expect(time).toBeInTheDocument()
    expect(time?.getAttribute('datetime')).toBe('2026-03-08T12:00:00Z')
  })

  it('renders phone as primary contact when email is absent', () => {
    const clientWithPhone: Client = { ...ANONYMOUS_CLIENT, phone: '+5491199999999' }
    render(<ClientCard client={clientWithPhone} />)
    expect(screen.getByText('+5491199999999')).toBeInTheDocument()
  })
})
