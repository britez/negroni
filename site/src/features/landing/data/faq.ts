export interface FaqItem {
  id: string
  question: string
  answer: string
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'multi-artist',
    question: '¿Negroni funciona para estudios con varios artistas?',
    answer:
      'Sí. Podés invitar artistas a tu estudio por email. Cada artista gestiona su propia agenda, clientes y portfolio de forma independiente, mientras vos tenés visibilidad total del estudio.',
  },
  {
    id: 'invite-artist',
    question: '¿Qué pasa cuando invito a un artista?',
    answer:
      'El artista recibe un email con un link de invitación. Al aceptarlo, crea su cuenta y queda asociado automáticamente a tu estudio. Vos configurás su porcentaje de comisión antes o después de la invitación.',
  },
  {
    id: 'free-plan',
    question: '¿Puedo usar Negroni gratis para siempre?',
    answer:
      'El plan Free está disponible sin límite de tiempo para estudios con 1 artista. Si tu equipo crece, podés pasar al plan Pro o Studio en cualquier momento.',
  },
  {
    id: 'data-security',
    question: '¿Mis datos y los de mis clientes están seguros?',
    answer:
      'Absolutamente. Negroni usa arquitectura multi-tenant: los datos de cada estudio están completamente aislados. Toda la comunicación va por HTTPS y las contraseñas se almacenan con cifrado bcrypt.',
  },
  {
    id: 'cancel-subscription',
    question: '¿Puedo cancelar mi suscripción en cualquier momento?',
    answer:
      'Sí. No hay contratos de permanencia. Podés cancelar o cambiar de plan cuando quieras desde el panel de configuración de tu estudio.',
  },
  {
    id: 'no-install',
    question: '¿Necesito instalar algo o funciona en el navegador?',
    answer:
      'Negroni funciona 100% en el navegador, sin instalación. También podés agregarlo a la pantalla de inicio de tu celular como una app (PWA).',
  },
]
