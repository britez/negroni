import { describe, it, expect } from 'vitest'
import { decodeJwtPayload } from './decode-jwt'

// Helper to build a fake JWT (unsigned, header.payload.signature)
// Uses encodeURIComponent to properly handle unicode characters
function buildFakeJwt(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const jsonStr = JSON.stringify(payload)
  // Encode unicode-safe: percent-encode → unescape → btoa
  const body = btoa(unescape(encodeURIComponent(jsonStr)))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
  return `${header}.${body}.fakesignature`
}

describe('decodeJwtPayload', () => {
  it('decodes a valid JWT payload', () => {
    const token = buildFakeJwt({ sub: 'user-uuid', role: 'founder' })
    const result = decodeJwtPayload<{ sub: string; role: string }>(token)
    expect(result).toEqual({ sub: 'user-uuid', role: 'founder' })
  })

  it('decodes studioId from payload', () => {
    const token = buildFakeJwt({ sub: 'uid', studioId: 'studio-uuid', role: 'founder' })
    const result = decodeJwtPayload<{ studioId: string }>(token)
    expect(result?.studioId).toBe('studio-uuid')
  })

  it('returns null for a token with fewer than 3 parts', () => {
    expect(decodeJwtPayload('invalid')).toBeNull()
    expect(decodeJwtPayload('only.two')).toBeNull()
  })

  it('returns null for a completely malformed token', () => {
    expect(decodeJwtPayload('!@#.$$$')).toBeNull()
  })

  it('returns null for an empty string', () => {
    expect(decodeJwtPayload('')).toBeNull()
  })

  it('handles a payload with unicode characters', () => {
    const token = buildFakeJwt({ fullName: 'María García' })
    const result = decodeJwtPayload<{ fullName: string }>(token)
    expect(result?.fullName).toBe('María García')
  })
})
