import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { RecentClients } from './recent-clients'
import { MOCK_RECENT_CLIENTS } from '../data/mock-data'

describe('RecentClients', () => {
  describe('with clients', () => {
    it('renders the section title', () => {
      render(<RecentClients />)
      expect(screen.getByText('Clientes recientes')).toBeInTheDocument()
    })

    it('renders a "Ver todos" link when clients are present', () => {
      render(<RecentClients />)
      expect(screen.getByText('Ver todos los clientes →')).toBeInTheDocument()
    })

    it('renders all 3 mock client names', () => {
      render(<RecentClients />)
      MOCK_RECENT_CLIENTS.forEach((client) => {
        expect(screen.getByText(client.fullName)).toBeInTheDocument()
      })
    })

    it('renders last visit text for each client', () => {
      render(<RecentClients />)
      expect(screen.getByText('hace 2 días')).toBeInTheDocument()
      expect(screen.getByText('hace 4 días')).toBeInTheDocument()
      expect(screen.getByText('hace 1 semana')).toBeInTheDocument()
    })

    it('renders "Nuevo" classification badge in blue', () => {
      render(<RecentClients />)
      const badge = screen.getByText('Nuevo')
      expect(badge.className).toContain('bg-blue-900')
      expect(badge.className).toContain('text-blue-300')
    })

    it('renders "VIP" classification badge in amber', () => {
      render(<RecentClients />)
      const badge = screen.getByText('VIP')
      expect(badge.className).toContain('bg-amber-900')
      expect(badge.className).toContain('text-amber-300')
    })

    it('renders "Recurrente" classification badge in emerald', () => {
      render(<RecentClients />)
      const badge = screen.getByText('Recurrente')
      expect(badge.className).toContain('bg-emerald-900')
      expect(badge.className).toContain('text-emerald-300')
    })

    it('renders initials via UserAvatar for each client', () => {
      render(<RecentClients />)
      // Lucas Fernández → "LF"
      expect(screen.getByText('LF')).toBeInTheDocument()
      // Ana Rodríguez → "AR"
      expect(screen.getByText('AR')).toBeInTheDocument()
    })

    it('accepts custom clients list', () => {
      const custom = [
        { id: 'x1', fullName: 'Test User', lastVisit: 'ayer', classification: 'vip' as const },
      ]
      render(<RecentClients clients={custom} />)
      expect(screen.getByText('Test User')).toBeInTheDocument()
      expect(screen.getByText('VIP')).toBeInTheDocument()
    })

    it('renders section with accessible label', () => {
      render(<RecentClients />)
      expect(screen.getByRole('region', { name: 'Clientes recientes' })).toBeInTheDocument()
    })
  })

  describe('empty state', () => {
    it('renders empty state message when no clients', () => {
      render(<RecentClients clients={[]} />)
      expect(screen.getByText('Todavía no tenés clientes registrados.')).toBeInTheDocument()
    })

    it('renders an "Agregar el primero" link in empty state', () => {
      render(<RecentClients clients={[]} />)
      expect(screen.getByText('Agregar el primero')).toBeInTheDocument()
    })

    it('does not render "Ver todos" in empty state', () => {
      render(<RecentClients clients={[]} />)
      expect(screen.queryByText('Ver todos los clientes →')).not.toBeInTheDocument()
    })
  })
})
