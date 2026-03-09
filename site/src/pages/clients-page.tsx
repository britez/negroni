import { useState, useEffect } from 'react'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { Spinner } from '@/components/ui/spinner'
import {
  useClients,
  useCreateClient,
  ClientCard,
  ClientForm,
  ClientsEmptyState,
} from '@/features/clients'
import type { CreateClientFormValues } from '@/features/clients'

// ─── Modal ────────────────────────────────────────────────────────────────────

interface RegisterClientModalProps {
  studioId: string
  onClose: () => void
  onRegistered: () => void
}

function RegisterClientModal({ studioId, onClose, onRegistered }: RegisterClientModalProps) {
  const { mutate, isPending, error } = useCreateClient({
    studioId,
    onSuccess: onRegistered,
  })

  function handleSubmit(values: CreateClientFormValues) {
    // Clean up empty optional strings before sending
    mutate({
      fullName: values.fullName,
      email: values.email || undefined,
      phone: values.phone || undefined,
      medicalNotes: values.medicalNotes || undefined,
      tags: values.tags,
    })
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Registrar cliente"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div className="relative w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-white">Registrar cliente</h2>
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

        <ClientForm
          isPending={isPending}
          apiError={error}
          onSubmit={handleSubmit}
          onCancel={onClose}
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
      Cliente registrado.
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function ClientsPage() {
  const { user } = useAuth()
  const studioId = user?.studioId ?? ''

  const { filteredClients, searchTerm, setSearchTerm, isLoading } = useClients(studioId)

  const [modalOpen, setModalOpen] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)

  function handleRegistered() {
    setModalOpen(false)
    setShowSuccess(true)
  }

  if (isLoading) return <Spinner />

  return (
    <div className="flex flex-col gap-6 p-6 md:p-8">
      {/* Page header */}
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <h1 className="text-xl font-bold text-white">Clientes</h1>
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
          Registrar cliente
        </button>
      </header>

      {/* Search */}
      <div className="relative max-w-sm">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z"
            clipRule="evenodd"
          />
        </svg>
        <input
          type="search"
          placeholder="Buscar por nombre o email…"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          aria-label="Buscar clientes"
          className="w-full rounded-lg border border-zinc-700 bg-zinc-800 pl-9 pr-3 py-2 text-sm text-white placeholder-zinc-500 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
        />
      </div>

      {/* Content */}
      {filteredClients.length === 0 ? (
        <ClientsEmptyState onRegister={() => setModalOpen(true)} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredClients.map((client) => (
            <ClientCard key={client.id} client={client} />
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && studioId && (
        <RegisterClientModal
          studioId={studioId}
          onClose={() => setModalOpen(false)}
          onRegistered={handleRegistered}
        />
      )}

      {/* Success toast */}
      {showSuccess && <SuccessToast onDismiss={() => setShowSuccess(false)} />}
    </div>
  )
}
