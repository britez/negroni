import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { TestimonialsSection } from './testimonials-section'
import { TESTIMONIALS } from './data/testimonials'

describe('TestimonialsSection', () => {
  describe('structure', () => {
    it('renders a <section> with id="testimonials"', () => {
      render(<TestimonialsSection />)
      const section = document.getElementById('testimonials')
      expect(section).toBeInTheDocument()
      expect(section?.tagName.toLowerCase()).toBe('section')
    })

    it('has aria-labelledby pointing to the headline', () => {
      render(<TestimonialsSection />)
      expect(document.getElementById('testimonials')).toHaveAttribute(
        'aria-labelledby',
        'testimonials-headline',
      )
    })
  })

  describe('header', () => {
    it('renders the section title as <h2>', () => {
      render(<TestimonialsSection />)
      const heading = screen.getByRole('heading', { level: 2 })
      expect(heading).toHaveTextContent('Lo que dicen los estudios que ya usan Negroni')
    })

    it('heading has id="testimonials-headline"', () => {
      render(<TestimonialsSection />)
      expect(document.getElementById('testimonials-headline')).toBeInTheDocument()
    })
  })

  describe('testimonial cards', () => {
    it('renders one card per testimonial in TESTIMONIALS', () => {
      render(<TestimonialsSection />)
      expect(screen.getAllByRole('figure')).toHaveLength(TESTIMONIALS.length)
    })

    it('renders each person name', () => {
      render(<TestimonialsSection />)
      TESTIMONIALS.forEach(({ name }) => {
        expect(screen.getByText(name)).toBeInTheDocument()
      })
    })

    it('renders each quote', () => {
      render(<TestimonialsSection />)
      TESTIMONIALS.forEach(({ quote }) => {
        expect(screen.getByText(quote)).toBeInTheDocument()
      })
    })

    it('renders each avatar initials', () => {
      render(<TestimonialsSection />)
      TESTIMONIALS.forEach(({ avatarInitials }) => {
        expect(screen.getByText(avatarInitials)).toBeInTheDocument()
      })
    })

    it('renders "Early adopter" badge for every card', () => {
      render(<TestimonialsSection />)
      expect(screen.getAllByText('Early adopter')).toHaveLength(TESTIMONIALS.length)
    })
  })

  describe('responsive layout', () => {
    it('grid has 1-col and lg:3-col classes', () => {
      render(<TestimonialsSection />)
      const heading = screen.getByRole('heading', { level: 2 })
      const grid = heading.closest('div')?.nextElementSibling
      expect(grid?.className).toContain('grid-cols-1')
      expect(grid?.className).toContain('lg:grid-cols-3')
    })
  })

  describe('styling', () => {
    it('section has differentiated background', () => {
      render(<TestimonialsSection />)
      const section = document.getElementById('testimonials')
      expect(section?.className).toContain('bg-zinc-900/30')
    })
  })
})
