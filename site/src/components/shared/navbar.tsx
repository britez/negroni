import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useScrollPosition } from '@/hooks/use-scroll-position'
import { MobileMenu, NAV_LINKS } from './mobile-menu'

export function Navbar() {
  const scrolled = useScrollPosition()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-zinc-950/95 backdrop-blur-sm border-b'
          : 'bg-zinc-950 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <a href="/" className="flex items-center gap-2 text-xl font-bold text-white">
          <span aria-hidden="true">🍸</span>
          <span className="text-amber-500">negroni</span>
        </a>

        {/* Desktop nav */}
        <nav
          className="hidden lg:flex items-center gap-8"
          aria-label="Navegación principal"
        >
          {NAV_LINKS.map(({ label, href }) => (
            <a
              key={href}
              href={href}
              className="text-zinc-400 hover:text-white transition-colors text-sm font-medium"
            >
              {label}
            </a>
          ))}
        </nav>

        {/* Desktop CTAs */}
        <div className="hidden lg:flex items-center gap-3">
          <Link
            to="/login"
            className="px-4 py-2 text-sm font-medium text-zinc-300 border border-zinc-700 rounded-lg hover:border-zinc-500 hover:text-white transition-colors"
          >
            Entrar
          </Link>
          <Link
            to="/register"
            className="px-4 py-2 text-sm font-medium bg-amber-500 hover:bg-amber-400 text-zinc-950 rounded-lg transition-colors"
          >
            Empezar gratis
          </Link>
        </div>

        {/* Mobile: register CTA + hamburger */}
        <div className="flex lg:hidden items-center gap-2">
          <Link
            to="/register"
            className="px-3 py-1.5 text-sm font-medium bg-amber-500 hover:bg-amber-400 text-zinc-950 rounded-lg transition-colors"
          >
            Empezar gratis
          </Link>
          <button
            type="button"
            aria-label="Abrir menú de navegación"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            onClick={() => setIsMenuOpen(true)}
            className="p-2 text-zinc-400 hover:text-white transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-6 h-6"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
              />
            </svg>
          </button>
        </div>
      </div>

      <MobileMenu
        id="mobile-menu"
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
      />
    </header>
  )
}
