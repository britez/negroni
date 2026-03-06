import { useEffect } from 'react'
import { Link } from 'react-router-dom'

export const NAV_LINKS = [
  { label: 'Cómo funciona', href: '#features' },
  { label: 'Planes', href: '#pricing' },
  { label: 'Preguntas frecuentes', href: '#faq' },
] as const

interface MobileMenuProps {
  id?: string
  isOpen: boolean
  onClose: () => void
}

export function MobileMenu({ id, isOpen, onClose }: MobileMenuProps) {
  useEffect(() => {
    if (!isOpen) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div role="dialog" aria-modal="true" aria-label="Menú de navegación" id={id}>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/60 z-40"
        onClick={onClose}
        aria-hidden="true"
      />
      {/* Panel */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-zinc-950 border-b border-zinc-800 pt-16 pb-6 px-6 space-y-4">
        <nav aria-label="Menú móvil" className="space-y-1">
          {NAV_LINKS.map(({ label, href }) => (
            <a
              key={href}
              href={href}
              onClick={onClose}
              className="block py-3 text-zinc-300 hover:text-white border-b border-zinc-800 text-base font-medium transition-colors"
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="space-y-3 pt-2">
          <Link
            to="/login"
            onClick={onClose}
            className="block w-full text-center px-4 py-3 text-sm font-medium text-zinc-300 border border-zinc-700 rounded-lg hover:border-zinc-500 hover:text-white transition-colors"
          >
            Entrar
          </Link>
          <Link
            to="/register"
            onClick={onClose}
            className="block w-full text-center px-4 py-3 text-sm font-medium bg-amber-500 hover:bg-amber-400 text-zinc-950 rounded-lg transition-colors"
          >
            Empezar gratis
          </Link>
        </div>
      </div>
    </div>
  )
}
