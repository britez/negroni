import { render, screen, within } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { HeroVisual } from './hero-visual'

describe('HeroVisual', () => {
  describe('rendering', () => {
    it('renders without crashing', () => {
      const { container } = render(<HeroVisual />)
      expect(container.firstChild).toBeInTheDocument()
    })

    it('is aria-hidden (decorative)', () => {
      const { container } = render(<HeroVisual />)
      const root = container.firstChild as HTMLElement
      expect(root).toHaveAttribute('aria-hidden', 'true')
    })
  })

  describe('window bar', () => {
    it('renders the window title text', () => {
      render(<HeroVisual />)
      expect(screen.getByText('🍸 negroni.app — dashboard')).toBeInTheDocument()
    })

    it('renders the three window control circles', () => {
      const { container } = render(<HeroVisual />)
      const circles = container.querySelectorAll('.rounded-full.w-3.h-3')
      expect(circles).toHaveLength(3)
    })
  })

  describe('metrics', () => {
    it('renders the "Citas hoy" metric', () => {
      render(<HeroVisual />)
      expect(screen.getByText('Citas hoy')).toBeInTheDocument()
      expect(screen.getByText('8')).toBeInTheDocument()
    })

    it('renders the "Clientes" metric', () => {
      render(<HeroVisual />)
      expect(screen.getByText('Clientes')).toBeInTheDocument()
      expect(screen.getByText('142')).toBeInTheDocument()
    })

    it('renders the "Ingresos" metric', () => {
      render(<HeroVisual />)
      expect(screen.getByText('Ingresos')).toBeInTheDocument()
      expect(screen.getByText('$3.2k')).toBeInTheDocument()
    })
  })

  describe('appointments list', () => {
    it('renders the section title', () => {
      render(<HeroVisual />)
      expect(screen.getByText('Próximas citas')).toBeInTheDocument()
    })

    it('renders three appointments', () => {
      render(<HeroVisual />)
      const confirmed = screen.getAllByText('Confirmada')
      expect(confirmed).toHaveLength(3)
    })

    it('renders Carlos M. appointment at 10:00', () => {
      render(<HeroVisual />)
      const row = screen.getByText('Carlos M.').closest('div[class*="flex"]')!
      expect(within(row as HTMLElement).getByText('10:00')).toBeInTheDocument()
      expect(screen.getByText('Ana · Traditional')).toBeInTheDocument()
    })

    it('renders Sofia R. appointment at 12:30', () => {
      render(<HeroVisual />)
      const row = screen.getByText('Sofia R.').closest('div[class*="flex"]')!
      expect(within(row as HTMLElement).getByText('12:30')).toBeInTheDocument()
      expect(screen.getByText('Luis · Blackwork')).toBeInTheDocument()
    })

    it('renders Diego P. appointment at 15:00', () => {
      render(<HeroVisual />)
      const row = screen.getByText('Diego P.').closest('div[class*="flex"]')!
      expect(within(row as HTMLElement).getByText('15:00')).toBeInTheDocument()
      expect(screen.getByText('Ana · Neo-trad')).toBeInTheDocument()
    })
  })
})
