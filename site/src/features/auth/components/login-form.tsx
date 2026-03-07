import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { loginSchema, type LoginFormValues } from '../schemas'
import { PasswordInput } from './password-input'

export function LoginForm() {
  const { login } = useAuth()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = (data: LoginFormValues) => {
    login.mutate(data)
  }

  if (login.isSuccess) {
    return (
      <div role="status" aria-live="polite" className="text-center space-y-4 py-4">
        <p className="text-white font-semibold text-lg">
          Todavía no estamos abiertos, pero guardamos tu lugar.
        </p>
        <p className="text-zinc-400">
          Anotate en la lista de espera y avisamos cuando abramos.{' '}
          <a href="/#early-access" className="text-amber-500 hover:text-amber-400 font-medium">
            Quiero mi lugar
          </a>
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="space-y-1">
        <input
          type="email"
          placeholder="hola@mi-estudio.com"
          aria-label="Email"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? 'login-email-error' : undefined}
          className="w-full px-4 py-3 rounded-lg bg-zinc-900 border border-zinc-700 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
          {...register('email')}
        />
        {errors.email && (
          <p id="login-email-error" role="alert" className="text-sm text-red-400">
            {errors.email.message}
          </p>
        )}
      </div>

      <PasswordInput
        aria-label="Contraseña"
        placeholder="Tu contraseña"
        aria-invalid={!!errors.password}
        error={errors.password?.message}
        {...register('password')}
      />

      <button
        type="submit"
        disabled={login.isPending}
        className="w-full px-6 py-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 disabled:cursor-not-allowed text-zinc-950 font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
      >
        {login.isPending ? (
          <>
            <svg aria-hidden="true" className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <span>Entrando...</span>
          </>
        ) : (
          'Entrar'
        )}
      </button>
    </form>
  )
}
