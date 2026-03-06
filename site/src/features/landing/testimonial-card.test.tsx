import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { TestimonialCard } from './testimonial-card'

const defaultProps = {
  name: 'Valentina Torres',
  role: 'Founder',
  studio: 'Black Mamba Tattoo Studio',
  city: 'CABA',
  quote: 'Antes manejaba todo por WhatsApp. Ahora el estudio funciona solo mientras yo tatúo.',
  avatarInitials: 'VT',
  avatarColor: 'bg-rose-600',
}

describe('TestimonialCard', () => {
  describe('rendering', () => {
    it('renders without crashing', () => {
      const { container } = render(<TestimonialCard {...defaultProps} />)
      expect(container.firstChild).toBeInTheDocument()
    })

    it('renders as a <figure> element', () => {
      render(<TestimonialCard {...defaultProps} />)
      expect(screen.getByRole('figure')).toBeInTheDocument()
    })

    it('has aria-label with the person name', () => {
      render(<TestimonialCard {...defaultProps} />)
      expect(screen.getByRole('figure')).toHaveAttribute(
        'aria-label',
        'Testimonio de Valentina Torres',
      )
    })
  })

  describe('decorative quote', () => {
    it('renders the opening quote character', () => {
      render(<TestimonialCard {...defaultProps} />)
      expect(screen.getByText('"')).toBeInTheDocument()
    })

    it('opening quote is aria-hidden', () => {
      render(<TestimonialCard {...defaultProps} />)
      expect(screen.getByText('"')).toHaveAttribute('aria-hidden', 'true')
    })

    it('opening quote has amber accent class', () => {
      render(<TestimonialCard {...defaultProps} />)
      expect(screen.getByText('"').className).toContain('text-amber-500/60')
    })
  })

  describe('quote content', () => {
    it('renders the quote inside a blockquote', () => {
      render(<TestimonialCard {...defaultProps} />)
      expect(screen.getByRole('blockquote')).toBeInTheDocument()
    })

    it('renders the quote text', () => {
      render(<TestimonialCard {...defaultProps} />)
      expect(screen.getByText(defaultProps.quote)).toBeInTheDocument()
    })

    it('quote text has italic style class', () => {
      render(<TestimonialCard {...defaultProps} />)
      expect(screen.getByText(defaultProps.quote).className).toContain('italic')
    })
  })

  describe('figcaption', () => {
    it('renders the person name', () => {
      render(<TestimonialCard {...defaultProps} />)
      expect(screen.getByText('Valentina Torres')).toBeInTheDocument()
    })

    it('renders role, studio and city', () => {
      render(<TestimonialCard {...defaultProps} />)
      expect(
        screen.getByText('Founder · Black Mamba Tattoo Studio, CABA'),
      ).toBeInTheDocument()
    })

    it('renders avatar initials', () => {
      render(<TestimonialCard {...defaultProps} />)
      expect(screen.getByText('VT')).toBeInTheDocument()
    })

    it('avatar is aria-hidden', () => {
      render(<TestimonialCard {...defaultProps} />)
      expect(screen.getByText('VT')).toHaveAttribute('aria-hidden', 'true')
    })

    it('avatar has the provided color class', () => {
      render(<TestimonialCard {...defaultProps} />)
      expect(screen.getByText('VT').className).toContain('bg-rose-600')
    })

    it('renders the "Early adopter" badge', () => {
      render(<TestimonialCard {...defaultProps} />)
      expect(screen.getByText('Early adopter')).toBeInTheDocument()
    })
  })

  describe('with different props', () => {
    it('renders Rodrigo testimonial correctly', () => {
      render(
        <TestimonialCard
          name="Rodrigo Cáceres"
          role="Founder"
          studio="Inkside Estudio"
          city="Córdoba"
          quote="El módulo de clientes me cambió la vida."
          avatarInitials="RC"
          avatarColor="bg-violet-600"
        />,
      )
      expect(screen.getByRole('figure')).toHaveAttribute(
        'aria-label',
        'Testimonio de Rodrigo Cáceres',
      )
      expect(screen.getByText('RC').className).toContain('bg-violet-600')
      expect(screen.getByText('Founder · Inkside Estudio, Córdoba')).toBeInTheDocument()
    })
  })
})
