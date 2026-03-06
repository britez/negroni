import { Link } from 'react-router-dom'

export function TermsPage() {
  return (
    <div className="min-h-screen bg-zinc-950 py-16 px-6">
      <div className="mx-auto max-w-3xl">
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-300 transition-colors mb-8"
        >
          ← Volver al inicio
        </Link>

        <h1 className="text-3xl font-extrabold text-white mb-2">Términos y Condiciones</h1>
        <p className="text-sm text-zinc-500 mb-6">Última actualización: marzo 2026</p>

        <div
          role="note"
          className="mb-8 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-400"
        >
          Documento en revisión legal. Versión final disponible antes del lanzamiento oficial.
        </div>

        <div className="space-y-8 text-zinc-400 leading-relaxed">
          <section>
            <h2 className="text-lg font-semibold text-white mb-3">1. Descripción del servicio</h2>
            <p>
              Negroni es un sistema de gestión (ERP) diseñado para estudios de tatuaje. La
              plataforma permite gestionar turnos, clientes, artistas, pagos y portfolio desde
              un único panel de control.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-white mb-3">2. Condiciones de uso</h2>
            <p>
              Al registrarte en Negroni aceptás utilizar la plataforma únicamente para fines
              legítimos de gestión de tu estudio de tatuaje. Queda prohibido el uso para
              actividades ilícitas o que violen los derechos de terceros.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-white mb-3">3. Cuentas y responsabilidad</h2>
            <p>
              Sos responsable de mantener la confidencialidad de tus credenciales de acceso.
              Cada estudio (tenant) es responsable de los datos que carga en la plataforma.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-white mb-3">4. Planes y facturación</h2>
            <p>
              Los precios están sujetos a cambios con previo aviso. Podés cancelar tu
              suscripción en cualquier momento sin penalidades. Los cargos ya realizados no son
              reembolsables salvo error de facturación.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-white mb-3">5. Contacto</h2>
            <p>
              Para consultas sobre estos términos:{' '}
              <a
                href="mailto:hola@negroni.app"
                className="text-amber-500 hover:text-amber-400 underline"
              >
                hola@negroni.app
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
