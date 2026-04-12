// availability-form.test.tsx — Tests para el formulario de disponibilidad

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/render-with-providers'
import { AvailabilityForm } from './availability-form'
import type { StudioAvailability } from '@/types/studio'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const mockAvailability: StudioAvailability = {
  id: 'avail-1',
  studioId: 'studio-1',
  defaultBlockMin: 60,
  schedule: {
    monday:    { enabled: true, openTime: '10:00', closeTime: '20:00' },
    tuesday:   { enabled: false, openTime: '10:00', closeTime: '20:00' },
    wednesday: { enabled: true, openTime: '09:00', closeTime: '18:00' },
    thursday:  { enabled: false, openTime: '10:00', closeTime: '20:00' },
    friday:    { enabled: true, openTime: '10:00', closeTime: '21:00' },
    saturday:  { enabled: false, openTime: '10:00', closeTime: '20:00' },
    sunday:    { enabled: false, openTime: '10:00', closeTime: '20:00' },
  },
  updatedAt: '2026-03-21T00:00:00Z',
}

function renderForm(overrides: {
  initialValues?: StudioAvailability | null
  isSubmitting?: boolean
  onSubmit?: ReturnType<typeof vi.fn>
} = {}) {
  const onSubmit = vi.fn()
  return {
    onSubmit,
    ...renderWithProviders(
      <AvailabilityForm
        initialValues={overrides.initialValues ?? null}
        isSubmitting={overrides.isSubmitting ?? false}
        onSubmit={onSubmit}
      />,
    ),
  }
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('AvailabilityForm', () => {
  describe('title and description', () => {
    it('renders the page title', () => {
      renderForm()
      expect(screen.getByText('Disponibilidad del estudio')).toBeInTheDocument()
    })

    it('renders the description', () => {
      renderForm()
      expect(
        screen.getByText('Configurá los días y horarios en los que se pueden agendar turnos.'),
      ).toBeInTheDocument()
    })
  })

  describe('duration select', () => {
    it('renders the duration label', () => {
      renderForm()
      expect(screen.getByText('Duración de cada turno:')).toBeInTheDocument()
    })

    it('renders all duration options', () => {
      renderForm()
      expect(screen.getByText('15 min')).toBeInTheDocument()
      expect(screen.getByText('30 min')).toBeInTheDocument()
      expect(screen.getByText('1 hora')).toBeInTheDocument()
      expect(screen.getByText('1 hora 30 min')).toBeInTheDocument()
      expect(screen.getByText('2 horas')).toBeInTheDocument()
    })
  })

  describe('days of the week', () => {
    it('renders all 7 days', () => {
      renderForm()
      expect(screen.getByText('Lunes')).toBeInTheDocument()
      expect(screen.getByText('Martes')).toBeInTheDocument()
      expect(screen.getByText('Miércoles')).toBeInTheDocument()
      expect(screen.getByText('Jueves')).toBeInTheDocument()
      expect(screen.getByText('Viernes')).toBeInTheDocument()
      expect(screen.getByText('Sábado')).toBeInTheDocument()
      expect(screen.getByText('Domingo')).toBeInTheDocument()
    })
  })

  describe('informative message (CA-8)', () => {
    it('renders the informational message', () => {
      renderForm()
      expect(
        screen.getByText(
          'Los cambios se aplican a los nuevos turnos. Los turnos ya agendados no se modifican.',
        ),
      ).toBeInTheDocument()
    })
  })

  describe('submit button', () => {
    it('renders "Guardar disponibilidad" CTA button', () => {
      renderForm()
      expect(screen.getByRole('button', { name: 'Guardar disponibilidad' })).toBeInTheDocument()
    })

    it('shows "Guardando…" when submitting', () => {
      renderForm({ isSubmitting: true })
      expect(screen.getByRole('button', { name: 'Guardando…' })).toBeInTheDocument()
    })

    it('disables button when submitting', () => {
      renderForm({ isSubmitting: true })
      expect(screen.getByRole('button', { name: 'Guardando…' })).toBeDisabled()
    })
  })

  describe('initial values', () => {
    it('loads initial values when provided', () => {
      renderForm({ initialValues: mockAvailability })

      // Monday should be enabled with the loaded times
      const mondayToggle = screen.getByRole('button', { name: /lunes habilitado/i })
      expect(mondayToggle).toBeInTheDocument()
    })

    it('uses defaults when no initial values', () => {
      renderForm({ initialValues: null })

      // All days should be disabled by default
      const mondayToggle = screen.getByRole('button', { name: /lunes deshabilitado/i })
      expect(mondayToggle).toBeInTheDocument()
    })
  })
})
