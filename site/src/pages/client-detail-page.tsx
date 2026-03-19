import { useParams } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { Spinner } from '@/components/ui/spinner'
import {
  useClientDetail,
  useTattooWorks,
  TattooWorkCard,
  TattooWorksEmptyState,
  LinkedAccountBadge,
} from '@/features/clients'

// ─── Page ─────────────────────────────────────────────────────────────────────

export function ClientDetailPage() {
  const { id = '' } = useParams<{ id: string }>()
  const { user } = useAuth()
  const studioId = user?.studioId ?? ''

  const { client, isLoading: isClientLoading } = useClientDetail(id, studioId)
  const { data: works = [], isLoading: isWorksLoading } = useTattooWorks({
    studioId,
    clientId: id,
  })

  if (isClientLoading || isWorksLoading) return <Spinner />

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 px-6 py-4 border-b border-zinc-800 bg-zinc-900">
        <Link
          to="/clientes"
          aria-label="Volver a clientes"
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
        <div className="mt-3 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-white">
              {client?.fullName ?? (
                <span className="inline-block h-6 w-40 rounded bg-zinc-700 animate-pulse" />
              )}
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Historial de trabajos y datos del cliente.
            </p>
          </div>
          <Link
            to={`/clientes/${id}/trabajos/nuevo`}
            className="inline-flex items-center gap-2 rounded-lg bg-amber-500 hover:bg-amber-400 px-4 py-2 text-sm font-medium text-zinc-950 transition-colors shrink-0"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-4 h-4"
              aria-hidden="true"
            >
              <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
            </svg>
            Nuevo trabajo
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="flex flex-col gap-6 p-6 md:p-8">
          {/* Client metadata */}
          {client && (
            <section aria-label="Datos del cliente">
              <div className="flex flex-col gap-1 text-sm text-zinc-400">
                {client.email && <span>{client.email}</span>}
                {client.phone && <span>{client.phone}</span>}
              </div>

              {client.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {client.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center rounded-full bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-2">
                <LinkedAccountBadge linkedUserId={client.linkedUserId} />
              </div>
            </section>
          )}

          {/* Works section */}
          <section aria-label="Trabajos">
            <h2 className="text-base font-semibold text-white mb-4">Trabajos</h2>

            {works.length === 0 ? (
              <TattooWorksEmptyState clientId={id} />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {works.map((work) => (
                  <TattooWorkCard key={work.id} work={work} />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
