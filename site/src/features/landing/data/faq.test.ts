import { describe, it, expect } from 'vitest'
import { FAQ_ITEMS } from './faq'

describe('FAQ_ITEMS', () => {
  it('has at least 6 items', () => {
    expect(FAQ_ITEMS.length).toBeGreaterThanOrEqual(6)
  })

  it('each item has a non-empty string id', () => {
    FAQ_ITEMS.forEach((item) => {
      expect(typeof item.id).toBe('string')
      expect(item.id.trim()).toBeTruthy()
    })
  })

  it('each item has a non-empty question', () => {
    FAQ_ITEMS.forEach((item) => {
      expect(item.question.trim()).toBeTruthy()
    })
  })

  it('each item has a non-empty answer', () => {
    FAQ_ITEMS.forEach((item) => {
      expect(item.answer.trim()).toBeTruthy()
    })
  })

  it('all ids are unique', () => {
    const ids = FAQ_ITEMS.map((item) => item.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('all questions are unique', () => {
    const questions = FAQ_ITEMS.map((item) => item.question)
    expect(new Set(questions).size).toBe(questions.length)
  })
})
