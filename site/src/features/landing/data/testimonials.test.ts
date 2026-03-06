import { describe, it, expect } from 'vitest'
import { TESTIMONIALS } from './testimonials'
import type { Testimonial } from './testimonials'

describe('TESTIMONIALS data', () => {
  it('exports at least 3 testimonials', () => {
    expect(TESTIMONIALS.length).toBeGreaterThanOrEqual(3)
  })

  it('all testimonial ids are unique', () => {
    const ids = TESTIMONIALS.map((t) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  describe('data integrity for each testimonial', () => {
    it.each(TESTIMONIALS)('testimonial "$id" has non-empty id', ({ id }) => {
      expect(id.trim()).not.toBe('')
    })

    it.each(TESTIMONIALS)('testimonial "$id" has non-empty name', ({ name }) => {
      expect(name.trim()).not.toBe('')
    })

    it.each(TESTIMONIALS)('testimonial "$id" has non-empty role', ({ role }) => {
      expect(role.trim()).not.toBe('')
    })

    it.each(TESTIMONIALS)('testimonial "$id" has non-empty studio', ({ studio }) => {
      expect(studio.trim()).not.toBe('')
    })

    it.each(TESTIMONIALS)('testimonial "$id" has non-empty city', ({ city }) => {
      expect(city.trim()).not.toBe('')
    })

    it.each(TESTIMONIALS)('testimonial "$id" has non-empty quote', ({ quote }) => {
      expect(quote.trim()).not.toBe('')
    })

    it.each(TESTIMONIALS)('testimonial "$id" avatarInitials has 2 chars', ({ avatarInitials }) => {
      expect(avatarInitials.trim().length).toBe(2)
    })

    it.each(TESTIMONIALS)('testimonial "$id" avatarColor starts with bg-', ({ avatarColor }) => {
      expect(avatarColor).toMatch(/^bg-/)
    })
  })

  it('contains valentina testimonial', () => {
    expect(TESTIMONIALS.find((t) => t.id === 'valentina')).toBeDefined()
  })

  it('contains rodrigo testimonial', () => {
    expect(TESTIMONIALS.find((t) => t.id === 'rodrigo')).toBeDefined()
  })

  it('contains laura testimonial', () => {
    expect(TESTIMONIALS.find((t) => t.id === 'laura')).toBeDefined()
  })

  it('conforms to Testimonial interface shape', () => {
    TESTIMONIALS.forEach((t: Testimonial) => {
      expect(typeof t.id).toBe('string')
      expect(typeof t.name).toBe('string')
      expect(typeof t.role).toBe('string')
      expect(typeof t.studio).toBe('string')
      expect(typeof t.city).toBe('string')
      expect(typeof t.quote).toBe('string')
      expect(typeof t.avatarInitials).toBe('string')
      expect(typeof t.avatarColor).toBe('string')
    })
  })
})
