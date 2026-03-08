import { AppointmentStatusBadge } from './appointment-status-badge'
import { MOCK_APPOINTMENTS_TODAY } from '../data/mock-data'
import type { MockAppointment } from '../data/mock-data'

// TODO: reemplazar con React Query hook en Fase 2

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TodayAppointmentsProps {
  appointments?: MockAppointment[]
}

// ─── Component ────────────────────────────────────────────────────────────────

export function TodayAppointments({ appointments = MOCK_APPOINTMENTS_TODAY }: TodayAppointmentsProps) {
  return (
    <section aria-label="Turnos de hoy">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-white">Turnos de hoy</h2>
        {appointments.length > 0 && (
          <a
            href="/dashboard/agenda"
            className="text-sm text-orange-400 hover:text-orange-300 transition-colors"
          >
            Ver todos los turnos →
          </a>
        )}
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden">
        {appointments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center gap-3">
            <span className="text-4xl" aria-hidden="true">📅</span>
            <p className="text-zinc-400 text-sm">No tenés turnos para hoy. ¡Buen día!</p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <table className="hidden lg:table w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-800 text-left text-zinc-500">
                  <th className="px-5 py-3 font-medium">Hora</th>
                  <th className="px-5 py-3 font-medium">Cliente</th>
                  <th className="px-5 py-3 font-medium">Artista</th>
                  <th className="px-5 py-3 font-medium">Duración</th>
                  <th className="px-5 py-3 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((appt) => (
                  <tr key={appt.id} className="border-b border-zinc-800/60 last:border-0">
                    <td className="px-5 py-3 font-mono text-zinc-300">{appt.time}</td>
                    <td className="px-5 py-3 text-white">{appt.clientName}</td>
                    <td className="px-5 py-3 text-zinc-400">con {appt.artistName}</td>
                    <td className="px-5 py-3 text-zinc-400">{appt.duration}</td>
                    <td className="px-5 py-3">
                      <AppointmentStatusBadge status={appt.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Mobile cards */}
            <ul className="lg:hidden divide-y divide-zinc-800/60">
              {appointments.map((appt) => (
                <li key={appt.id} className="px-4 py-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm text-zinc-300">{appt.time}</span>
                    <AppointmentStatusBadge status={appt.status} />
                  </div>
                  <p className="text-sm font-medium text-white">{appt.clientName}</p>
                  <p className="text-xs text-zinc-400">con {appt.artistName} · {appt.duration}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  )
}
