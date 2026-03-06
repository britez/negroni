export type PasswordStrengthLevel = 0 | 1 | 2 | 3

export function getPasswordStrength(password: string): PasswordStrengthLevel {
  if (!password) return 0
  let score = 0
  if (password.length >= 8) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  // any non-empty password is at least Débil (score 1)
  return (score || 1) as PasswordStrengthLevel
}

const LABELS: Record<PasswordStrengthLevel, string> = {
  0: '',
  1: 'Débil',
  2: 'Media',
  3: 'Fuerte',
}

const COLORS: Record<PasswordStrengthLevel, string> = {
  0: 'bg-zinc-700',
  1: 'bg-red-500',
  2: 'bg-yellow-400',
  3: 'bg-green-500',
}

export interface PasswordStrengthProps {
  password: string
}

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const strength = getPasswordStrength(password)

  if (!password) return null

  return (
    <div className="space-y-1" aria-live="polite">
      <div className="flex gap-1" role="img" aria-label={`Fortaleza de contraseña: ${LABELS[strength]}`}>
        {([1, 2, 3] as const).map((level) => (
          <div
            key={level}
            className={`h-1 flex-1 rounded-full transition-colors ${
              strength >= level ? COLORS[strength] : 'bg-zinc-700'
            }`}
          />
        ))}
      </div>
      <p className="text-xs text-zinc-400">
        Fortaleza:{' '}
        <span className="font-medium" data-testid="strength-label">
          {LABELS[strength]}
        </span>
      </p>
    </div>
  )
}
