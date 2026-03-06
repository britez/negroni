import { describe, it, expect } from 'vitest'
import { FEATURES } from './features'
import type { Feature } from './features'

describe('FEATURES data', () => {
  it('exports exactly 6 features', () => {
    expect(FEATURES).toHaveLength(6)
  })

  it('all feature ids are unique', () => {
    const ids = FEATURES.map((f) => f.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  describe('data integrity for each feature', () => {
    it.each(FEATURES)('feature "$id" has non-empty id', ({ id }) => {
      expect(id.trim()).not.toBe('')
    })

    it.each(FEATURES)('feature "$id" has non-empty icon', ({ icon }) => {
      expect(icon.trim()).not.toBe('')
    })

    it.each(FEATURES)('feature "$id" has non-empty title', ({ title }) => {
      expect(title.trim()).not.toBe('')
    })

    it.each(FEATURES)('feature "$id" has non-empty description', ({ description }) => {
      expect(description.trim()).not.toBe('')
    })
  })

  it('contains the agenda feature', () => {
    expect(FEATURES.find((f) => f.id === 'agenda')).toBeDefined()
  })

  it('contains the clients feature', () => {
    expect(FEATURES.find((f) => f.id === 'clients')).toBeDefined()
  })

  it('contains the payments feature', () => {
    expect(FEATURES.find((f) => f.id === 'payments')).toBeDefined()
  })

  it('contains the artists feature', () => {
    expect(FEATURES.find((f) => f.id === 'artists')).toBeDefined()
  })

  it('contains the portfolio feature', () => {
    expect(FEATURES.find((f) => f.id === 'portfolio')).toBeDefined()
  })

  it('contains the reports feature', () => {
    expect(FEATURES.find((f) => f.id === 'reports')).toBeDefined()
  })

  it('conforms to Feature interface shape', () => {
    FEATURES.forEach((f: Feature) => {
      expect(typeof f.id).toBe('string')
      expect(typeof f.icon).toBe('string')
      expect(typeof f.title).toBe('string')
      expect(typeof f.description).toBe('string')
    })
  })
})
