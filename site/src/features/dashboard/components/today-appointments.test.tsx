import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TodayAppointments } from './today-appointments'
import { MOCK_APPOINTMENTS_TODAY } from '../data/mock-data'

describe('TodayAppointments', () => {
  describe('with appointments', () => {
    it('renders the section title', () => {
      render(<TodayAppointments />)
      expect(screen.getByText('Turnos de hoy')).toBeInTheDocument()
    })

    it('renders a "Ver todos" link when there are appointments', () => {
      render(<TodayAppointments />)
      expect(screen.getByText('Ver todos los turnos →')).toBeInTheDocument()
    })

    it('renders all 5 mock appointments (client names visible)', () => {
      render(<TodayAppointments />)
      MOCK_APPOINTMENTS_TODAY.forEach((appt) => {
        // getAllByText because desktop + mobile both render the name
        expect(screen.getAllByText(appt.clientName).length).toBeGreaterThanOrEqual(1)
      })
    })

    it('renders appointment times', () => {
      render(<TodayAppointments />)
      expect(screen.getAllByText('10:00').length).toBeGreaterThanOrEqual(1)
      expect(screen.getAllByText('11:30').length).toBeGreaterThanOrEqual(1)
    })

    it('renders status badges for each appointment', () => {
      render(<TodayAppointments />)
      // "Confirmado" appears for two appointments × 2 renders (desktop + mobile)
      expect(screen.getAllByText('Confirmado').length).toBeGreaterThanOrEqual(2)
      expect(screen.getAllByText('En curso').length).toBeGreaterThanOrEqual(1)
    })

    it('renders artist names', () => {
      render(<TodayAppointments />)
      expect(screen.getAllByText(/Rodrigo Cáceres/).length).toBeGreaterThanOrEqual(1)
    })

    it('accepts custom appointments list', () => {
      const custom = [
        {
          id: 'x1',
          time: '09:00',
          clientName: 'Test Cliente',
          artistName: 'Test Artista',
          duration: '1 hs',
          status: 'confirmed' as const,
        },
      ]
      render(<TodayAppointments appointments={custom} />)
      expect(screen.getAllByText('Test Cliente').length).toBeGreaterThanOrEqual(1)
    })

    it('renders section with accessible label', () => {
      render(<TodayAppointments />)
      expect(screen.getByRole('region', { name: 'Turnos de hoy' })).toBeInTheDocument()
    })
  })

  describe('empty state', () => {
    it('renders the empty state message when no appointments', () => {
      render(<TodayAppointments appointments={[]} />)
      expect(screen.getByText('No tenés turnos para hoy. ¡Buen día!')).toBeInTheDocument()
    })

    it('does not render "Ver todos" link in empty state', () => {
      render(<TodayAppointments appointments={[]} />)
      expect(screen.queryByText('Ver todos los turnos →')).not.toBeInTheDocument()
    })

    it('renders a calendar emoji in the empty state', () => {
      render(<TodayAppointments appointments={[]} />)
      expect(screen.getByText('📅')).toBeInTheDocument()
    })
  })
})
