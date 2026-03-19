import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createClientSchema } from '../schemas'
import type { CreateClientFormValues } from '../schemas'
import type { CreateClientApiError } from '../hooks/use-create-client'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ClientFormProps {
  isPending: boolean
  apiError: CreateClientApiError | null
  onSubmit: (values: CreateClientFormValues) => void
  onCancel: () => void
  layout?: 'single' | 'two-column'
}

// ─── Component ────────────────────────────────────────────────────────────────

export function ClientForm({ isPending, apiError, onSubmit, onCancel, layout = 'single' }: ClientFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateClientFormValues>({
    resolver: zodResolver(createClientSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      medicalNotes: '',
    },
  })

  const isTwoColumn = layout === 'two-column'
  const gridClass = isTwoColumn
    ? 'grid grid-cols-1 md:grid-cols-2 gap-6'
    : 'flex flex-col gap-5'

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      aria-label="Formulario de cliente"
    >
      <div className={gridClass}>
        {/* fullName */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="fullName"
            className="text-sm font-medium text-zinc-200"
          >
            Nombre del cliente
          </label>
          <input
            id="fullName"
            type="text"
            autoComplete="name"
            placeholder="Ej: Valentina Gómez"
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 disabled:opacity-50"
            disabled={isPending}
            {...register('fullName')}
          />
          {errors.fullName && (
            <p role="alert" className="text-xs text-red-400">
              {errors.fullName.message}
            </p>
          )}
        </div>

        {/* phone */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="phone"
            className="text-sm font-medium text-zinc-200"
          >
            Teléfono (opcional)
          </label>
          <input
            id="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+5491112345678"
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 disabled:opacity-50"
            disabled={isPending}
            {...register('phone')}
          />
        </div>

        {/* email */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="email"
            className="text-sm font-medium text-zinc-200"
          >
            Email (opcional)
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="vale@gmail.com"
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 disabled:opacity-50"
            disabled={isPending}
            {...register('email')}
          />
          <p className="text-xs text-zinc-500">
            Si tiene cuenta en Negroni, su historial quedará vinculado automáticamente.
          </p>
          {errors.email && (
            <p role="alert" className="text-xs text-red-400">
              {errors.email.message}
            </p>
          )}
          {apiError?.type === 'email_conflict' && (
            <p role="alert" className="text-xs text-red-400">
              {apiError.message}
            </p>
          )}
        </div>

        {/* medicalNotes — full width in two-column layout */}
        <div className={`flex flex-col gap-1${isTwoColumn ? ' md:col-span-2' : ''}`}>
          <label
            htmlFor="medicalNotes"
            className="text-sm font-medium text-zinc-200"
          >
            Notas de salud relevantes
          </label>
          <textarea
            id="medicalNotes"
            rows={3}
            placeholder="Alergias, condiciones o medicación relevante..."
            className="w-full resize-none rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 disabled:opacity-50"
            disabled={isPending}
            {...register('medicalNotes')}
          />
          <p className="text-xs text-zinc-500">
            Alergias, condiciones de piel, medicación. Solo el equipo del estudio puede verlas.
          </p>
        </div>

        {/* Generic server error — full width in two-column layout */}
        {apiError?.type === 'server' && (
          <p role="alert" className={`text-xs text-red-400 text-center${isTwoColumn ? ' md:col-span-2' : ''}`}>
            {apiError.message}
          </p>
        )}

        {/* Actions — full width in two-column layout */}
        <div className={`flex justify-end gap-3 pt-1${isTwoColumn ? ' md:col-span-2' : ''}`}>
          <button
            type="button"
            onClick={onCancel}
            disabled={isPending}
            className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-300 hover:text-white border border-zinc-700 hover:border-zinc-500 transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-amber-500 hover:bg-amber-400 px-4 py-2 text-sm font-medium text-zinc-950 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? 'Registrando…' : 'Registrar cliente'}
          </button>
        </div>
      </div>
    </form>
  )
}
