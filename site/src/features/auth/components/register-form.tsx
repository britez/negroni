import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { isAxiosError } from 'axios'
import { registerSchema, type RegisterFormValues } from '../schemas'
import { useRegister } from '../hooks/use-register'
import { slugify } from '@/utils/slugify'
import { PasswordInput } from './password-input'
import { PasswordStrength } from './password-strength'

export function RegisterForm() {
  const mutation = useRegister()
  const slugEditedByUser = useRef(false)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  })

  const password = watch('password', '')
  const studioName = watch('studioName', '')

  // Auto-generate slug from studioName unless user has manually edited it
  useEffect(() => {
    if (!slugEditedByUser.current) {
      setValue('studioSlug', slugify(studioName), { shouldValidate: false })
    }
  }, [studioName, setValue])

  const onSubmit = (data: RegisterFormValues) => {
    // Strip acceptTerms — not part of the API DTO
    const { acceptTerms: _acceptTerms, ...dto } = data
    mutation.mutate(dto, {
      onError: (error) => {
        if (!isAxiosError(error)) {
          setError('root', {
            message:
              'Algo no salió bien de nuestro lado. Intentá de nuevo o escribinos a hola@negroni.app',
          })
          return
        }

        const status = error.response?.status
        const message: string =
          typeof error.response?.data?.message === 'string'
            ? error.response.data.message
            : ''

        if (status === 409 && /email/i.test(message)) {
          setError('email', {
            message: 'Ya existe una cuenta con ese email. ¿Querés iniciar sesión?',
          })
          return
        }
        if (status === 409 && /slug/i.test(message)) {
          setError('studioSlug', {
            message:
              'Ese nombre de estudio ya está en uso. Probá con una variación, por ejemplo agregando tu ciudad.',
          })
          return
        }
        if (status === 429) {
          setError('root', {
            message: 'Demasiados intentos. Esperá unos minutos e intentá de nuevo.',
          })
          return
        }
        setError('root', {
          message:
            'Algo no salió bien de nuestro lado. Intentá de nuevo o escribinos a hola@negroni.app',
        })
      },
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {/* Global API error banner */}
      {errors.root && (
        <div role="alert" className="rounded-lg bg-red-950/50 border border-red-800 px-4 py-3 text-sm text-red-400">
          {errors.root.message}
        </div>
      )}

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

      {/* Studio slug */}
      <div className="space-y-1">
        <label className="block text-sm text-zinc-400 mb-1">
          Dirección web de tu estudio
        </label>
        <div className="flex rounded-lg overflow-hidden border border-zinc-700 focus-within:ring-2 focus-within:ring-amber-500 focus-within:border-transparent">
          <span className="px-3 py-3 bg-zinc-800 text-zinc-500 text-sm select-none border-r border-zinc-700 whitespace-nowrap">
            negroni.app/
          </span>
          <input
            type="text"
            aria-label="Dirección web de tu estudio"
            aria-invalid={!!errors.studioSlug}
            aria-describedby="register-slug-hint register-slug-error"
            className="flex-1 px-3 py-3 bg-zinc-900 text-white placeholder-zinc-500 focus:outline-none text-sm"
            {...register('studioSlug', {
              onChange: () => {
                slugEditedByUser.current = true
              },
            })}
          />
        </div>
        <p id="register-slug-hint" className="text-xs text-zinc-500">
          Así te van a encontrar tus clientes: negroni.app/tu-estudio
        </p>
        {errors.studioSlug && (
          <p id="register-slug-error" role="alert" className="text-sm text-red-400">
            {errors.studioSlug.message}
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
        disabled={mutation.isPending}
        className="w-full px-6 py-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 disabled:cursor-not-allowed text-zinc-950 font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
      >
        {mutation.isPending ? (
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
