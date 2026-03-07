// ─── Color palette (deterministic, never changes between renders) ─────────────
const AVATAR_COLORS = [
  'bg-orange-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-violet-500',
  'bg-cyan-500',
  'bg-emerald-500',
] as const

// ─── Size tokens ──────────────────────────────────────────────────────────────
const SIZE_CLASSES = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
} as const

// ─── Pure helpers (exported for unit testing) ─────────────────────────────────

/**
 * Returns the first + last initials of a full name (uppercase).
 * Single-word names return only the first letter. Empty string returns '?'.
 */
export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

/**
 * Returns a deterministic Tailwind bg-* class derived from the first character
 * of `name`. The same name always maps to the same color.
 */
export function getAvatarColor(name: string): string {
  if (!name) return AVATAR_COLORS[0]
  const index = name.charCodeAt(0) % AVATAR_COLORS.length
  return AVATAR_COLORS[index]
}

// ─── Component ────────────────────────────────────────────────────────────────

export interface UserAvatarProps {
  fullName: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function UserAvatar({ fullName, size = 'md', className = '' }: UserAvatarProps) {
  const initials = getInitials(fullName)
  const colorClass = getAvatarColor(fullName)
  const sizeClass = SIZE_CLASSES[size]

  return (
    <span
      aria-label={`Avatar de ${fullName}`}
      className={`inline-flex items-center justify-center rounded-full font-semibold text-white shrink-0 ${colorClass} ${sizeClass} ${className}`.trim()}
    >
      {initials}
    </span>
  )
}
