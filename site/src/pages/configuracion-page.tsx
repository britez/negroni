// configuracion-page.tsx — Página de configuración de disponibilidad

import { useState } from 'react'
import { useAuth } from '@/features/auth/hooks/use-auth'
import { useStudioAvailability } from '@/features/studio/hooks/use-studio-availability'
import { useUpsertAvailability } from '@/features/studio/hooks/use-upsert-availability'
import { AvailabilityForm } from '@/features/studio/components/availability-form'
import { AvailabilityFormSkeleton } from '@/features/studio/components/availability-form-skeleton'
import type { AvailabilityFormValues } from '@/features/studio/schemas'

export function ConfiguracionPage() {
  const { user } = useAuth()
  const studioId = user?.studioId ?? ''

  // Feedback state (inline, sin librería de toast)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const { data, isLoading, isError } = useStudioAvailability(studioId)
  const { mutate, isPending } = useUpsertAvailability(studioId)

  const handleSubmit = (values: AvailabilityFormValues) => {
    setFeedback(null)
    mutate(values, {
      onSuccess: () => {
        setFeedback({ type: 'success', message: 'Disponibilidad guardada' })
        setTimeout(() => setFeedback(null), 3000)
      },
      onError: () => {
        setFeedback({ type: 'error', message: 'Algo no salió bien. Intentá de nuevo.' })
        setTimeout(() => setFeedback(null), 3000)
      },
    })
  }

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="flex flex-col h-screen">
        <header className="sticky top-0 z-10 px-6 py-4 border-b border-zinc-800 bg-zinc-900">
          <h1 className="text-xl font-semibold text-white">Configuración</h1>
        </header>
        <main className="flex-1 overflow-y-auto">
          <div className="p-6 md:p-8">
            <AvailabilityFormSkeleton />
          </div>
        </main>
      </div>
    )
  }

  // Error de carga inicial
  if (isError) {
    return (
      <div className="flex flex-col h-screen">
        <header className="sticky top-0 z-10 px-6 py-4 border-b border-zinc-800 bg-zinc-900">
          <h1 className="text-xl font-semibold text-white">Configuración</h1>
        </header>
        <main className="flex-1 overflow-y-auto">
          <div className="p-6 md:p-8">
            <p className="text-red-400">No se pudo cargar la configuración</p>
          </div>
        </main>
      </div>
    )
  }

  // Formulario
  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 px-6 py-4 border-b border-zinc-800 bg-zinc-900">
        <h1 className="text-xl font-semibold text-white">Configuración</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Disponibilidad y horarios del estudio.
        </p>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="flex flex-col gap-6 p-6 md:p-8 max-w-2xl">
          {/* Feedback inline */}
          {feedback && (
            <div
              className={`mb-2 px-4 py-3 rounded-md ${
                feedback.type === 'success'
                  ? 'bg-emerald-900/50 text-emerald-400 border border-emerald-800'
                  : 'bg-red-900/50 text-red-400 border border-red-800'
              }`}
            >
              {feedback.message}
            </div>
          )}

          <AvailabilityForm
            initialValues={data?.data ?? null}
            isSubmitting={isPending}
            onSubmit={handleSubmit}
          />
        </div>
      </main>
    </div>
  )
}
