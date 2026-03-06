import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { PasswordStrength, getPasswordStrength } from './password-strength'

describe('getPasswordStrength', () => {
  it('returns 0 for empty string', () => {
    expect(getPasswordStrength('')).toBe(0)
  })

  it('returns 1 for password with only length >= 8', () => {
    expect(getPasswordStrength('abcdefgh')).toBe(1)
  })

  it('returns 1 for password with only uppercase', () => {
    expect(getPasswordStrength('ABC')).toBe(1)
  })

  it('returns 1 for password with only number', () => {
    expect(getPasswordStrength('123')).toBe(1)
  })

  it('returns 2 for password with length + uppercase', () => {
    expect(getPasswordStrength('Abcdefgh')).toBe(2)
  })

  it('returns 2 for password with length + number', () => {
    expect(getPasswordStrength('abcdefg1')).toBe(2)
  })

  it('returns 3 for password meeting all criteria', () => {
    expect(getPasswordStrength('Password1')).toBe(3)
  })
})

describe('PasswordStrength', () => {
  it('renders nothing when password is empty', () => {
    const { container } = render(<PasswordStrength password="" />)
    expect(container.firstChild).toBeNull()
  })

  it('renders strength bars when password is not empty', () => {
    render(<PasswordStrength password="abc" />)
    expect(screen.getByRole('img')).toBeInTheDocument()
  })

  it('shows "Débil" label for weak password (score 1)', () => {
    render(<PasswordStrength password="abc" />)
    expect(screen.getByTestId('strength-label')).toHaveTextContent('Débil')
  })

  it('shows "Media" label for medium password (score 2)', () => {
    render(<PasswordStrength password="Abcdefgh" />)
    expect(screen.getByTestId('strength-label')).toHaveTextContent('Media')
  })

  it('shows "Fuerte" label for strong password (score 3)', () => {
    render(<PasswordStrength password="Password1" />)
    expect(screen.getByTestId('strength-label')).toHaveTextContent('Fuerte')
  })

  it('aria-label on bars reflects current strength', () => {
    render(<PasswordStrength password="Password1" />)
    expect(screen.getByRole('img')).toHaveAttribute(
      'aria-label',
      'Fortaleza de contraseña: Fuerte',
    )
  })
})
