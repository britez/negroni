import { describe, it, expect } from 'vitest'
import { getGreeting, formatTodayLong } from './greeting'

function makeDate(hour: number): Date {
  const d = new Date(2026, 2, 9)  // Monday March 9, 2026
  d.setHours(hour, 0, 0, 0)
  return d
}

describe('getGreeting', () => {
  describe('time ranges', () => {
    it('returns "Buenos días" at 06:00', () => {
      expect(getGreeting('Ana Torres', makeDate(6))).toBe('Buenos días, Ana 👋')
    })

    it('returns "Buenos días" at 11:59', () => {
      expect(getGreeting('Ana Torres', makeDate(11))).toBe('Buenos días, Ana 👋')
    })

    it('returns "Buenas tardes" at 12:00', () => {
      expect(getGreeting('Ana Torres', makeDate(12))).toBe('Buenas tardes, Ana 👋')
    })

    it('returns "Buenas tardes" at 18:59', () => {
      expect(getGreeting('Ana Torres', makeDate(18))).toBe('Buenas tardes, Ana 👋')
    })

    it('returns "Buenas noches" at 19:00', () => {
      expect(getGreeting('Ana Torres', makeDate(19))).toBe('Buenas noches, Ana 👋')
    })

    it('returns "Buenas noches" at 23:00', () => {
      expect(getGreeting('Ana Torres', makeDate(23))).toBe('Buenas noches, Ana 👋')
    })

    it('returns "Buenas noches" at 00:00 (midnight)', () => {
      expect(getGreeting('Ana Torres', makeDate(0))).toBe('Buenas noches, Ana 👋')
    })

    it('returns "Buenas noches" at 05:59', () => {
      expect(getGreeting('Ana Torres', makeDate(5))).toBe('Buenas noches, Ana 👋')
    })
  })

  describe('name extraction', () => {
    it('uses only the first token of a full name', () => {
      expect(getGreeting('Juan Carlos García', makeDate(10))).toContain('Juan')
    })

    it('handles a single-word name', () => {
      expect(getGreeting('Maxi', makeDate(10))).toBe('Buenos días, Maxi 👋')
    })

    it('trims leading/trailing whitespace before splitting', () => {
      expect(getGreeting('  Luis  Torres  ', makeDate(10))).toContain('Luis')
    })
  })
})

describe('formatTodayLong', () => {
  it('returns a non-empty string', () => {
    expect(formatTodayLong(new Date(2026, 2, 9)).length).toBeGreaterThan(0)
  })

  it('includes the month name in Spanish', () => {
    // March 2026 → "marzo"
    expect(formatTodayLong(new Date(2026, 2, 9))).toMatch(/marzo/i)
  })

  it('includes the day number', () => {
    expect(formatTodayLong(new Date(2026, 2, 9))).toContain('9')
  })

  it('includes the weekday in Spanish', () => {
    // March 9, 2026 is a Monday → "lunes"
    expect(formatTodayLong(new Date(2026, 2, 9))).toMatch(/lunes/i)
  })
})
