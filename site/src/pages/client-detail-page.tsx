import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { Spinner } from '@/components/ui/spinner'
import {
  useClientDetail,
  useTattooWorks,
  useCreateTattooWork,
  TattooWorkCard,
  TattooWorksEmptyState,
  TattooWorkForm,
  LinkedAccountBadge,
} from '@/features/clients'
import type { CreateTattooWorkFormValues } from '@/features/clients'
import type { CreateTattooWorkApiError } from '@/features/clients/hooks/use-create-tattoo-work'

// ─── Modal ────────────────────────────────────────────────────────────────────

interface RegisterTattooWorkModalProps {
  studioId: string
  clientId: string
  showArtistSelector: boolean
  onClose: () => void
  onRegistered: () => void
}

function RegisterTattooWorkModal({
  studioId,
  clientId,
  showArtistSelector,
  onClose,
  onRegistered,
}: RegisterTattooWorkModalProps) {
  const { mutate, isPending, error } = useCreateTattooWork({
    studioId,
    clientId,
    onSuccess: onRegistered,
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
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Registrar trabajo"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div className="relative w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-white">Nuevo trabajo</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="text-zinc-400 hover:text-white transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-5 h-5"
              aria-hidden="true"
            >
              <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
            </svg>
          </button>
        </div>

        <TattooWorkForm
          isPending={isPending}
          apiError={error as CreateTattooWorkApiError | null}
          onSubmit={handleSubmit}
          onCancel={onClose}
          showArtistSelector={showArtistSelector}
        />
      </div>
    </div>
  )
}

// ─── Success toast ────────────────────────────────────────────────────────────

interface SuccessToastProps {
  onDismiss: () => void
}

function SuccessToast({ onDismiss }: SuccessToastProps) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 3000)
    return () => clearTimeout(timer)
  }, [onDismiss])

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-zinc-800 border border-zinc-700 px-4 py-3 text-sm text-white shadow-xl"
    >
      <span className="text-emerald-400">✓</span>
      Trabajo registrado. Cuando estén listos, agendá el primer turno desde la
      ficha del cliente.
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function ClientDetailPage() {
  const { id = '' } = useParams<{ id: string }>()
  const { user } = useAuth()
  const studioId = user?.studioId ?? ''
  const showArtistSelector = user?.role !== 'artist'

  const { client, isLoading: isClientLoading } = useClientDetail(id, studioId)
  const { data: works = [], isLoading: isWorksLoading } = useTattooWorks({
    studioId,
    clientId: id,
  })

  const [modalOpen, setModalOpen] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)

  function handleRegistered() {
    setModalOpen(false)
    setShowSuccess(true)
  }

  if (isClientLoading || isWorksLoading) return <Spinner />

  return (
    <div className="flex flex-col gap-6 p-6 md:p-8">
      {/* Client header */}
      {client && (
        <header className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <h1 className="text-xl font-bold text-white">{client.fullName}</h1>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-500 hover:bg-amber-400 px-4 py-2 text-sm font-medium text-zinc-950 transition-colors"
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
            </button>
          </div>

          <div className="flex flex-col gap-1 text-sm text-zinc-400">
            {client.email && <span>{client.email}</span>}
            {client.phone && <span>{client.phone}</span>}
          </div>

          {client.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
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

          <LinkedAccountBadge linkedUserId={client.linkedUserId} />
        </header>
      )}

      {/* Works section */}
      <section aria-label="Trabajos">
        <h2 className="text-base font-semibold text-white mb-4">Trabajos</h2>

        {works.length === 0 ? (
          <TattooWorksEmptyState onRegister={() => setModalOpen(true)} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {works.map((work) => (
              <TattooWorkCard key={work.id} work={work} />
            ))}
          </div>
        )}
      </section>

      {/* Modal */}
      {modalOpen && studioId && id && (
        <RegisterTattooWorkModal
          studioId={studioId}
          clientId={id}
          showArtistSelector={showArtistSelector}
          onClose={() => setModalOpen(false)}
          onRegistered={handleRegistered}
        />
      )}

      {/* Success toast */}
      {showSuccess && <SuccessToast onDismiss={() => setShowSuccess(false)} />}
    </div>
  )
}
