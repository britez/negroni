import { Link } from 'react-router-dom'

export function PrivacyPage() {
  return (
    <div className="min-h-screen bg-zinc-950 py-16 px-6">
      <div className="mx-auto max-w-3xl">
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-300 transition-colors mb-8"
        >
          ← Volver al inicio
        </Link>

        <h1 className="text-3xl font-extrabold text-white mb-2">Política de Privacidad</h1>
        <p className="text-sm text-zinc-500 mb-6">Última actualización: marzo 2026</p>

        <div
          role="note"
          className="mb-8 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-400"
        >
          Documento en revisión legal. Versión final disponible antes del lanzamiento oficial.
        </div>

        <div className="space-y-8 text-zinc-400 leading-relaxed">
          <section>
            <h2 className="text-lg font-semibold text-white mb-3">1. Datos que recopilamos</h2>
            <p>
              Recopilamos los datos que vos y tu equipo ingresan en la plataforma: nombre,
              email, información de clientes del estudio, turnos e historial de pagos. No
              compartimos estos datos con terceros salvo obligación legal.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-white mb-3">2. Cómo usamos tus datos</h2>
            <p>
              Los datos se usan exclusivamente para brindar el servicio de Negroni: mostrar
              tu agenda, gestionar clientes y generar reportes. No utilizamos tus datos para
              publicidad de terceros.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-white mb-3">3. Seguridad</h2>
            <p>
              Toda la comunicación con nuestros servidores va cifrada por HTTPS. Las
              contraseñas se almacenan con hash bcrypt. La arquitectura multi-tenant garantiza
              que los datos de cada estudio estén completamente aislados.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-white mb-3">
              4. Derechos ARCO (Acceso, Rectificación, Cancelación, Oposición)
            </h2>
            <p>
              Podés solicitar acceso, corrección o eliminación de tus datos en cualquier
              momento escribiéndonos a:{' '}
              <a
                href="mailto:hola@negroni.app"
                className="text-amber-500 hover:text-amber-400 underline"
              >
                hola@negroni.app
              </a>
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-white mb-3">5. Retención de datos</h2>
            <p>
              Conservamos tus datos mientras tu cuenta esté activa. Al cancelar tu suscripción,
              los datos permanecen disponibles por 30 días para exportación, luego son
              eliminados de forma permanente.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
