import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/use-auth'
import {
  useCreateTattooWork,
  TattooWorkForm,
} from '@/features/clients'
import type { CreateTattooWorkFormValues } from '@/features/clients'
import type { CreateTattooWorkApiError } from '@/features/clients/hooks/use-create-tattoo-work'

// ─── Page ─────────────────────────────────────────────────────────────────────

export function CreateTattooWorkPage() {
  const { id = '' } = useParams<{ id: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()

  const studioId = user?.studioId ?? ''
  const showArtistSelector = user?.role !== 'artist'

  const { mutate, isPending, error } = useCreateTattooWork({
    studioId,
    clientId: id,
    onSuccess: () => navigate(`/clientes/${id}`),
  })

  function handleSubmit(values: CreateTattooWorkFormValues) {
    mutate({
      description: values.description,
      bodyArea: values.bodyArea || undefined,
      style: values.style || undefined,
      estimatedSessions: values.estimatedSessions
        ? Number(values.estimatedSessions)
        : undefined,
      estimatedBudget: values.estimatedBudget
        ? Number(values.estimatedBudget)
        : undefined,
      notes: values.notes || undefined,
      artistId: values.artistId || undefined,
    })
  }

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 px-6 py-4 border-b border-zinc-800 bg-zinc-900">
        <Link
          to={`/clientes/${id}`}
          aria-label="Volver al cliente"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="w-4 h-4"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M11.78 5.22a.75.75 0 0 1 0 1.06L8.06 10l3.72 3.72a.75.75 0 1 1-1.06 1.06l-4.25-4.25a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0Z"
              clipRule="evenodd"
            />
          </svg>
          Volver
        </Link>
        <div className="mt-3">
          <h1 className="text-xl font-semibold text-white">Registrar trabajo</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Capturá la idea del cliente antes de que se enfríe. Podés completar los detalles después.
          </p>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="flex justify-center px-6 py-8 md:py-12">
          <div className="w-full max-w-3xl">
            <TattooWorkForm
              isPending={isPending}
              apiError={error as CreateTattooWorkApiError | null}
              onSubmit={handleSubmit}
              onCancel={() => navigate(`/clientes/${id}`)}
              showArtistSelector={showArtistSelector}
              layout="two-column"
            />
          </div>
        </div>
      </main>
    </div>
  )
}
