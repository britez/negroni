import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/use-auth'
import {
  useCreateClient,
  ClientForm,
} from '@/features/clients'
import type { CreateClientFormValues } from '@/features/clients'
import type { CreateClientApiError } from '@/features/clients/hooks/use-create-client'

// ─── Page ─────────────────────────────────────────────────────────────────────

export function CreateClientPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const studioId = user?.studioId ?? ''

  const { mutate, isPending, error } = useCreateClient({
    studioId,
    onSuccess: () => navigate('/clientes'),
  })

  function handleSubmit(values: CreateClientFormValues) {
    mutate({
      fullName: values.fullName,
      email: values.email || undefined,
      phone: values.phone || undefined,
      medicalNotes: values.medicalNotes || undefined,
      tags: values.tags,
    })
  }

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
        <div className="mt-3">
          <h1 className="text-xl font-semibold text-white">Registrar cliente</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Sumá un nuevo cliente al estudio. Completá lo que tenés ahora y ampliá el perfil después.
          </p>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="flex justify-center px-6 py-8 md:py-12">
          <div className="w-full max-w-3xl">
            <ClientForm
              isPending={isPending}
              apiError={error as CreateClientApiError | null}
              onSubmit={handleSubmit}
              onCancel={() => navigate('/clientes')}
              layout="two-column"
            />
          </div>
        </div>
      </main>
    </div>
  )
}
