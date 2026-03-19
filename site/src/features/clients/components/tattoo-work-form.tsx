import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createTattooWorkSchema, TATTOO_STYLE_VALUES } from '../schemas'
import type { CreateTattooWorkFormValues } from '../schemas'
import type { CreateTattooWorkApiError } from '../hooks/use-create-tattoo-work'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TattooWorkFormProps {
  isPending: boolean
  apiError: CreateTattooWorkApiError | null
  onSubmit: (values: CreateTattooWorkFormValues) => void
  onCancel: () => void
  showArtistSelector?: boolean
  layout?: 'single' | 'two-column'
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const STYLE_LABELS: Record<string, string> = {
  blackwork: 'Blackwork',
  realismo: 'Realismo',
  japones: 'Japonés',
  neotradicional: 'Neotradicional',
  acuarela: 'Acuarela',
  geometrico: 'Geométrico',
  dotwork: 'Dotwork',
  otro: 'Otro',
}

// ─── Component ────────────────────────────────────────────────────────────────

export function TattooWorkForm({
  isPending,
  apiError,
  onSubmit,
  onCancel,
  showArtistSelector = false,
  layout = 'single',
}: TattooWorkFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateTattooWorkFormValues>({
    resolver: zodResolver(createTattooWorkSchema),
    defaultValues: {
      description: '',
      bodyArea: '',
      style: undefined,
      estimatedSessions: '' as const,
      estimatedBudget: '' as const,
      artistId: '',
      notes: '',
    },
  })

  const isTwoColumn = layout === 'two-column'
  const gridClass = isTwoColumn
    ? 'grid grid-cols-1 md:grid-cols-2 gap-6'
    : 'flex flex-col gap-5'
  const fullWidthClass = isTwoColumn ? 'md:col-span-2' : ''

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      aria-label="Formulario de trabajo"
    >
      <div className={gridClass}>
        {/* Header */}
        <div className={fullWidthClass}>
          <h2 className="text-base font-semibold text-white">
            Registrar trabajo
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            Capturá la idea del cliente antes de que se enfríe. Podés completar
            los detalles después.
          </p>
        </div>

        {/* description — full width para facilitar escritura */}
        <div className={`flex flex-col gap-1 ${fullWidthClass}`}>
          <label
            htmlFor="description"
            className="text-sm font-medium text-zinc-200"
          >
            ¿Qué quiere tatuar?
          </label>
          <textarea
            id="description"
            rows={3}
            autoFocus
            placeholder="Ej: Manga sleeve con dragón japonés, colores sólidos..."
            className="w-full resize-none rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 disabled:opacity-50"
            disabled={isPending}
            {...register('description')}
          />
          {errors.description && (
            <p role="alert" className="text-xs text-red-400">
              {errors.description.message}
            </p>
          )}
        </div>

        {/* bodyArea — col izquierda */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="bodyArea"
            className="text-sm font-medium text-zinc-200"
          >
            Zona del cuerpo (opcional)
          </label>
          <input
            id="bodyArea"
            type="text"
            placeholder="Ej: Brazo derecho, espalda baja..."
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 disabled:opacity-50"
            disabled={isPending}
            {...register('bodyArea')}
          />
        </div>

        {/* estimatedSessions — col derecha */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="estimatedSessions"
            className="text-sm font-medium text-zinc-200"
          >
            Sesiones estimadas (opcional)
          </label>
          <input
            id="estimatedSessions"
            type="number"
            min={1}
            max={20}
            placeholder="Ej: 3"
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 disabled:opacity-50"
            disabled={isPending}
            {...register('estimatedSessions')}
          />
          {errors.estimatedSessions && (
            <p role="alert" className="text-xs text-red-400">
              {errors.estimatedSessions.message}
            </p>
          )}
        </div>

        {/* style — col izquierda */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="style"
            className="text-sm font-medium text-zinc-200"
          >
            Estilo (opcional)
          </label>
          <select
            id="style"
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 disabled:opacity-50"
            disabled={isPending}
            {...register('style')}
          >
            <option value="">Sin especificar</option>
            {TATTOO_STYLE_VALUES.map((s) => (
              <option key={s} value={s}>
                {STYLE_LABELS[s] ?? s}
              </option>
            ))}
          </select>
        </div>

        {/* estimatedBudget — col derecha */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="estimatedBudget"
            className="text-sm font-medium text-zinc-200"
          >
            Presupuesto estimado en ARS (opcional)
          </label>
          <input
            id="estimatedBudget"
            type="number"
            min={0}
            placeholder="Ej: 45000"
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 disabled:opacity-50"
            disabled={isPending}
            {...register('estimatedBudget')}
          />
          {errors.estimatedBudget && (
            <p role="alert" className="text-xs text-red-400">
              {errors.estimatedBudget.message}
            </p>
          )}
        </div>

        {/* artistId — col izquierda, solo visible para founders y admins */}
        {showArtistSelector && (
          <div className="flex flex-col gap-1">
            <label
              htmlFor="artistId"
              className="text-sm font-medium text-zinc-200"
            >
              Artista asignado (opcional)
            </label>
            <input
              id="artistId"
              type="text"
              placeholder="UUID del artista"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 disabled:opacity-50"
              disabled={isPending}
              {...register('artistId')}
            />
            {errors.artistId && (
              <p role="alert" className="text-xs text-red-400">
                {errors.artistId.message}
              </p>
            )}
          </div>
        )}

        {/* notes — col derecha (o siguiente columna disponible) */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="notes"
            className="text-sm font-medium text-zinc-200"
          >
            Notas internas (opcional)
          </label>
          <textarea
            id="notes"
            rows={3}
            placeholder="Referencia de imagen, preferencias del cliente, acuerdos previos..."
            className="w-full resize-none rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 disabled:opacity-50"
            disabled={isPending}
            {...register('notes')}
          />
          <p className="text-xs text-zinc-500">
            Solo el equipo del estudio puede ver esto.
          </p>
        </div>

        {/* Generic server error */}
        {apiError?.type === 'server' && (
          <p role="alert" className={`text-xs text-red-400 text-center ${fullWidthClass}`}>
            {apiError.message}
          </p>
        )}

        {/* Actions */}
        <div className={`flex justify-end gap-3 pt-1 ${fullWidthClass}`}>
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
            {isPending ? 'Registrando…' : 'Registrar trabajo'}
          </button>
        </div>
      </div>
    </form>
  )
}
