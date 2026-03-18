import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { ClientCard } from './client-card'
import type { Client } from '@/types/client'

// ─── Mock navigate ─────────────────────────────────────────────────────────────

const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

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

function renderCard(client: Client) {
  return render(
    <MemoryRouter>
      <ClientCard client={client} />
    </MemoryRouter>,
  )
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('ClientCard', () => {
  it('renders client fullName', () => {
    renderCard(BASE_CLIENT)
    expect(screen.getByText('Valentina Gómez')).toBeInTheDocument()
  })

  it('renders client email when present', () => {
    renderCard(BASE_CLIENT)
    expect(screen.getByText('vale@gmail.com')).toBeInTheDocument()
  })

  it('renders client phone when present', () => {
    renderCard(BASE_CLIENT)
    expect(screen.getByText('+5491112345678')).toBeInTheDocument()
  })

  it('renders UserAvatar with client initials', () => {
    renderCard(BASE_CLIENT)
    // "Valentina Gómez" → "VG"
    expect(screen.getByText('VG')).toBeInTheDocument()
  })

  it('renders tags as chips', () => {
    renderCard(BASE_CLIENT)
    expect(screen.getByText('nuevo')).toBeInTheDocument()
  })

  it('renders LinkedAccountBadge when linkedUserId is present', () => {
    renderCard(BASE_CLIENT)
    expect(screen.getByText('Cuenta Negroni vinculada')).toBeInTheDocument()
  })

  it('does not render LinkedAccountBadge when linkedUserId is undefined', () => {
    renderCard(ANONYMOUS_CLIENT)
    expect(screen.queryByText('Cuenta Negroni vinculada')).not.toBeInTheDocument()
  })

  it('does not render tags section when tags is empty', () => {
    renderCard(ANONYMOUS_CLIENT)
    // No tag chips
    const chips = document.querySelectorAll('.rounded-full.bg-zinc-800')
    expect(chips.length).toBe(0)
  })

  it('renders the article with accessible label', () => {
    renderCard(BASE_CLIENT)
    expect(screen.getByRole('article', { name: 'Cliente: Valentina Gómez' })).toBeInTheDocument()
  })

  it('renders a time element with the createdAt date', () => {
    renderCard(BASE_CLIENT)
    const time = document.querySelector('time')
    expect(time).toBeInTheDocument()
    expect(time?.getAttribute('datetime')).toBe('2026-03-08T12:00:00Z')
  })

  it('renders phone as primary contact when email is absent', () => {
    const clientWithPhone: Client = { ...ANONYMOUS_CLIENT, phone: '+5491199999999' }
    renderCard(clientWithPhone)
    expect(screen.getByText('+5491199999999')).toBeInTheDocument()
  })

  // TC UI-11
  it('navigates to /clientes/:id when the card is clicked', async () => {
    const user = userEvent.setup()
    renderCard(BASE_CLIENT)
    await user.click(screen.getByRole('article', { name: 'Cliente: Valentina Gómez' }))
    expect(mockNavigate).toHaveBeenCalledWith('/clientes/1')
  })
})
