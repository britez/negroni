import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '../hooks/use-auth'
import { registerSchema, type RegisterFormValues } from '../schemas'
import { PasswordInput } from './password-input'
import { PasswordStrength } from './password-strength'

export function RegisterForm() {
  const { register: registerMutation } = useAuth()

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  })

  const password = watch('password', '')

  const onSubmit = (data: RegisterFormValues) => {
    registerMutation.mutate(data)
  }

  if (registerMutation.isSuccess) {
    return (
      <div role="status" aria-live="polite" className="text-center space-y-4 py-4">
        <p className="text-white font-semibold text-lg">¡Ya estás en la lista!</p>
        <p className="text-zinc-400">
          Cuando abramos, sos de los primeros en saber. Mientras tanto, seguinos en Instagram:{' '}
          <a
            href="https://instagram.com/negroniapp"
            target="_blank"
            rel="noopener noreferrer"
            className="text-amber-500 hover:text-amber-400 font-medium"
          >
            @negroni.app
          </a>
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {/* Full name */}
      <div className="space-y-1">
        <input
          type="text"
          placeholder="Tu nombre completo"
          aria-label="Nombre completo"
          aria-invalid={!!errors.fullName}
          aria-describedby={errors.fullName ? 'register-fullname-error' : undefined}
          className="w-full px-4 py-3 rounded-lg bg-zinc-900 border border-zinc-700 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
          {...register('fullName')}
        />
        {errors.fullName && (
          <p id="register-fullname-error" role="alert" className="text-sm text-red-400">
            {errors.fullName.message}
          </p>
        )}
      </div>

      {/* Email */}
      <div className="space-y-1">
        <input
          type="email"
          placeholder="hola@mi-estudio.com"
          aria-label="Email"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? 'register-email-error' : undefined}
          className="w-full px-4 py-3 rounded-lg bg-zinc-900 border border-zinc-700 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
          {...register('email')}
        />
        {errors.email && (
          <p id="register-email-error" role="alert" className="text-sm text-red-400">
            {errors.email.message}
          </p>
        )}
      </div>

      {/* Password + strength */}
      <div className="space-y-2">
        <PasswordInput
          aria-label="Contraseña"
          placeholder="Al menos 8 caracteres"
          aria-invalid={!!errors.password}
          error={errors.password?.message}
          {...register('password')}
        />
        <PasswordStrength password={password} />
      </div>

      {/* Studio name */}
      <div className="space-y-1">
        <input
          type="text"
          placeholder="Black Mamba Tattoo, Inkside..."
          aria-label="Nombre del estudio"
          aria-invalid={!!errors.studioName}
          aria-describedby={errors.studioName ? 'register-studio-error' : undefined}
          className="w-full px-4 py-3 rounded-lg bg-zinc-900 border border-zinc-700 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
          {...register('studioName')}
        />
        {errors.studioName && (
          <p id="register-studio-error" role="alert" className="text-sm text-red-400">
            {errors.studioName.message}
          </p>
        )}
      </div>

      {/* Accept terms */}
      <div className="space-y-1">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            aria-label="Acepto los términos y condiciones"
            aria-invalid={!!errors.acceptTerms}
            aria-describedby={errors.acceptTerms ? 'register-terms-error' : undefined}
            className="mt-1 h-4 w-4 rounded border-zinc-700 bg-zinc-900 accent-amber-500"
            {...register('acceptTerms')}
          />
          <span className="text-sm text-zinc-400">
            Leí y acepto los{' '}
            <button
              type="button"
              onClick={() => alert('Próximamente')}
              className="text-amber-500 hover:text-amber-400 underline"
            >
              términos y condiciones
            </button>
          </span>
        </label>
        {errors.acceptTerms && (
          <p id="register-terms-error" role="alert" className="text-sm text-red-400">
            {errors.acceptTerms.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={registerMutation.isPending}
        className="w-full px-6 py-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 disabled:cursor-not-allowed text-zinc-950 font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
      >
        {registerMutation.isPending ? (
          <>
            <svg aria-hidden="true" className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <span>Creando estudio...</span>
          </>
        ) : (
          'Crear mi estudio'
        )}
      </button>
    </form>
  )
}
