import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AccordionItem } from './accordion'

const defaultProps = {
  title: '¿Pregunta de ejemplo?',
  children: 'Esta es la respuesta de ejemplo.',
  isOpen: false,
  onToggle: vi.fn(),
}

describe('AccordionItem', () => {
  describe('rendering', () => {
    it('renders the title', () => {
      render(<AccordionItem {...defaultProps} />)
      expect(screen.getByText('¿Pregunta de ejemplo?')).toBeInTheDocument()
    })

    it('renders the content', () => {
      render(<AccordionItem {...defaultProps} />)
      expect(screen.getByText('Esta es la respuesta de ejemplo.')).toBeInTheDocument()
    })

    it('renders a button', () => {
      render(<AccordionItem {...defaultProps} />)
      expect(screen.getByRole('button')).toBeInTheDocument()
    })
  })

  describe('accessibility', () => {
    it('button has aria-expanded="false" when closed', () => {
      render(<AccordionItem {...defaultProps} isOpen={false} />)
      expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false')
    })

    it('button has aria-expanded="true" when open', () => {
      render(<AccordionItem {...defaultProps} isOpen={true} />)
      expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true')
    })
  })

  describe('interaction', () => {
    it('calls onToggle when button is clicked', async () => {
      const onToggle = vi.fn()
      render(<AccordionItem {...defaultProps} onToggle={onToggle} />)
      await userEvent.click(screen.getByRole('button'))
      expect(onToggle).toHaveBeenCalledOnce()
    })
  })

  describe('animation classes', () => {
    it('content container has max-h-0 when closed', () => {
      render(<AccordionItem {...defaultProps} isOpen={false} />)
      const contentDiv = screen.getByRole('button').nextElementSibling
      expect(contentDiv?.className).toContain('max-h-0')
    })

    it('content container has max-h-96 when open', () => {
      render(<AccordionItem {...defaultProps} isOpen={true} />)
      const contentDiv = screen.getByRole('button').nextElementSibling
      expect(contentDiv?.className).toContain('max-h-96')
    })

    it('chevron has rotate-180 class when open', () => {
      render(<AccordionItem {...defaultProps} isOpen={true} />)
      const svg = document.querySelector('svg[aria-hidden="true"]')
      expect(svg?.getAttribute('class')).toContain('rotate-180')
    })

    it('chevron does not have rotate-180 class when closed', () => {
      render(<AccordionItem {...defaultProps} isOpen={false} />)
      const svg = document.querySelector('svg[aria-hidden="true"]')
      expect(svg?.getAttribute('class')).not.toContain('rotate-180')
    })
  })
})
