import { Link } from 'react-router-dom'
import { RegisterForm } from '@/features/auth/components/register-form'

export function RegisterPage() {
  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-4 py-12">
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
            <h1 className="text-2xl font-bold text-white">Creá tu estudio en Negroni</h1>
            <p className="text-zinc-400">Empezá a gestionar tu estudio de tatuaje hoy</p>
          </div>

          <RegisterForm />
        </div>

        {/* Footer link */}
        <p className="text-center text-sm text-zinc-500 mt-6">
          ¿Ya tenés cuenta?{' '}
          <Link to="/login" className="text-amber-500 hover:text-amber-400 font-medium">
            Iniciar sesión
          </Link>
        </p>
      </div>
    </div>
  )
}
