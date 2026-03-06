import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { FeatureCard } from './feature-card'

const defaultProps = {
  icon: '🗓️',
  title: 'Agenda inteligente',
  description: 'Turnos por artista, con confirmación automática al cliente.',
}

describe('FeatureCard', () => {
  describe('rendering', () => {
    it('renders without crashing', () => {
      const { container } = render(<FeatureCard {...defaultProps} />)
      expect(container.firstChild).toBeInTheDocument()
    })

    it('renders as an <article> element', () => {
      render(<FeatureCard {...defaultProps} />)
      expect(screen.getByRole('article')).toBeInTheDocument()
    })

    it('article has aria-label equal to title', () => {
      render(<FeatureCard {...defaultProps} />)
      expect(screen.getByRole('article')).toHaveAttribute('aria-label', 'Agenda inteligente')
    })
  })

  describe('content', () => {
    it('renders the icon', () => {
      render(<FeatureCard {...defaultProps} />)
      expect(screen.getByText('🗓️')).toBeInTheDocument()
    })

    it('icon wrapper is aria-hidden', () => {
      render(<FeatureCard {...defaultProps} />)
      const iconEl = screen.getByText('🗓️')
      expect(iconEl).toHaveAttribute('aria-hidden', 'true')
    })

    it('renders the title as an <h3>', () => {
      render(<FeatureCard {...defaultProps} />)
      const heading = screen.getByRole('heading', { level: 3 })
      expect(heading).toHaveTextContent('Agenda inteligente')
    })

    it('renders the description', () => {
      render(<FeatureCard {...defaultProps} />)
      expect(screen.getByText('Turnos por artista, con confirmación automática al cliente.')).toBeInTheDocument()
    })
  })

  describe('styling', () => {
    it('applies base card classes', () => {
      render(<FeatureCard {...defaultProps} />)
      const article = screen.getByRole('article')
      expect(article.className).toContain('rounded-2xl')
      expect(article.className).toContain('border-zinc-800')
      expect(article.className).toContain('bg-zinc-900/50')
    })

    it('applies hover transition classes', () => {
      render(<FeatureCard {...defaultProps} />)
      const article = screen.getByRole('article')
      expect(article.className).toContain('hover:border-amber-500/50')
      expect(article.className).toContain('transition-colors')
    })

    it('title has correct text styling', () => {
      render(<FeatureCard {...defaultProps} />)
      const heading = screen.getByRole('heading', { level: 3 })
      expect(heading.className).toContain('text-white')
      expect(heading.className).toContain('font-semibold')
    })

    it('description has muted text styling', () => {
      render(<FeatureCard {...defaultProps} />)
      const desc = screen.getByText(defaultProps.description)
      expect(desc.className).toContain('text-zinc-400')
    })
  })

  describe('with different props', () => {
    it('renders CRM card correctly', () => {
      render(<FeatureCard icon="👤" title="CRM de clientes" description="Ficha completa." />)
      expect(screen.getByText('👤')).toBeInTheDocument()
      expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('CRM de clientes')
      expect(screen.getByText('Ficha completa.')).toBeInTheDocument()
    })

    it('renders reports card correctly', () => {
      render(<FeatureCard icon="📊" title="Reportes y métricas" description="Dashboard en tiempo real." />)
      expect(screen.getByRole('article')).toHaveAttribute('aria-label', 'Reportes y métricas')
    })
  })
})
