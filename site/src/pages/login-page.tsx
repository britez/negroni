import { Link } from 'react-router-dom'
import { LoginForm } from '@/features/auth/components/login-form'

export function LoginPage() {
  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <a href="/" className="inline-flex items-center gap-2 text-2xl font-bold text-white">
            <span>🍸</span>
            <span>negroni</span>
          </a>
        </div>

        {/* Card */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 space-y-6">
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-bold text-white">Bienvenido de vuelta</h1>
            <p className="text-zinc-400">Ingresá a tu panel de Negroni</p>
          </div>

          <LoginForm />

          <p className="text-center text-sm text-zinc-500">
            <button
              type="button"
              onClick={() => alert('Próximamente')}
              className="text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              ¿Olvidaste tu contraseña?
            </button>
          </p>
        </div>

        {/* Footer link */}
        <p className="text-center text-sm text-zinc-500 mt-6">
          ¿No tenés cuenta?{' '}
          <Link to="/register" className="text-amber-500 hover:text-amber-400 font-medium">
            Registrá tu estudio
          </Link>
        </p>
      </div>
    </div>
  )
}
