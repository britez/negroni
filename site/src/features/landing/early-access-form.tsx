import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { z } from 'zod'

const earlyAccessSchema = z.object({
  email: z.string().email('Email inválido'),
  studioName: z
    .string()
    .min(2, 'Mínimo 2 caracteres')
    .max(80, 'Máximo 80 caracteres'),
})

type EarlyAccessFormValues = z.infer<typeof earlyAccessSchema>

interface SubmitPayload extends EarlyAccessFormValues {
  plan?: string
}

async function submitEarlyAccess(payload: SubmitPayload): Promise<void> {
  const url = import.meta.env.VITE_EARLY_ACCESS_FORM_URL as string
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  })
  if (!response.ok) throw new Error('Error al enviar el formulario')
}

export function EarlyAccessForm() {
  const plan = new URLSearchParams(window.location.search).get('plan') ?? undefined

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EarlyAccessFormValues>({
    resolver: zodResolver(earlyAccessSchema),
  })

  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: submitEarlyAccess,
  })

  const onSubmit = (data: EarlyAccessFormValues) => {
    mutate({ ...data, ...(plan ? { plan } : {}) })
  }

  if (isSuccess) {
    return (
      <div role="status" aria-live="polite" className="text-center space-y-4">
        <p className="text-xl font-semibold text-white">
          ¡Genial! Te avisamos cuando abramos.
        </p>
        <p className="text-zinc-400">
          Seguinos en Instagram para novedades.{' '}
          <a
            href="https://instagram.com/negroni.app"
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
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-4 w-full max-w-md mx-auto"
    >
      <div className="space-y-1">
        <input
          type="email"
          placeholder="hola@mi-estudio.com"
          aria-label="Email"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? 'email-error' : undefined}
          className="w-full px-4 py-3 rounded-lg bg-zinc-900 border border-zinc-700 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
          {...register('email')}
        />
        {errors.email && (
          <p id="email-error" role="alert" className="text-sm text-red-400">
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="space-y-1">
        <input
          type="text"
          placeholder="Black Mamba Tattoo Studio"
          aria-label="Nombre del estudio"
          aria-invalid={!!errors.studioName}
          aria-describedby={errors.studioName ? 'studio-name-error' : undefined}
          className="w-full px-4 py-3 rounded-lg bg-zinc-900 border border-zinc-700 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
          {...register('studioName')}
        />
        {errors.studioName && (
          <p id="studio-name-error" role="alert" className="text-sm text-red-400">
            {errors.studioName.message}
          </p>
        )}
      </div>

      {isError && (
        <p role="alert" className="text-sm text-red-400 text-center">
          Algo salió mal, intentá de nuevo.
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full px-6 py-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 disabled:cursor-not-allowed text-zinc-950 font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
      >
        {isPending ? (
          <>
            <svg
              aria-hidden="true"
              className="animate-spin h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            <span>Enviando...</span>
          </>
        ) : (
          'Quiero acceso anticipado'
        )}
      </button>
    </form>
  )
}
