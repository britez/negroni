# US-007 — FAQ Section ✅

**Fase:** 0 — Landing & Presencia SaaS  
**Módulo:** `site` — Landing Page  
**Prioridad:** 🟡 Media  
**Estimación:** 2 puntos  
**Estado:** ✅ Implementado

---

## Historia de Usuario

> **Como** visitante que tiene dudas sobre cómo funciona Negroni,  
> **quiero** encontrar respuestas a las preguntas más frecuentes sin necesidad de contactar al equipo,  
> **para** resolver mis dudas y tomar la decisión de registrarme con más confianza.

---

## Contexto

La sección de FAQ es especialmente importante para reducir la barrera de conversión de usuarios que no terminan de entender el modelo (¿qué pasa con mis artistas?, ¿cuánto cuesta realmente?, ¿mis datos están seguros?). Las preguntas deben estar orientadas al **Founder** del estudio, que es quien toma la decisión de adoptar la plataforma.

---

## Criterios de Aceptación

- [x] Título de sección: **"Preguntas Frecuentes"**
- [x] Subtítulo opcional: "Resolvemos tus dudas antes de empezar"
- [x] Mínimo **6 preguntas** con sus respuestas en formato acordeón (expand/collapse)
- [x] Solo una pregunta expandida a la vez (comportamiento accordion exclusivo)
- [x] Icono de flecha/chevron que rota al abrir/cerrar
- [x] Animación suave en la apertura/cierre (transición CSS)
- [x] Preguntas sugeridas:

  1. **¿Negroni funciona para estudios con varios artistas?**  
     "Sí. Podés invitar artistas a tu estudio por email. Cada artista gestiona su propia agenda, clientes y portfolio de forma independiente, mientras vos tenés visibilidad total del estudio."

  2. **¿Qué pasa cuando invito a un artista?**  
     "El artista recibe un email con un link de invitación. Al aceptarlo, crea su cuenta y queda asociado automáticamente a tu estudio. Vos configurás su porcentaje de comisión antes o después de la invitación."

  3. **¿Puedo usar Negroni gratis para siempre?**  
     "El plan Free está disponible sin límite de tiempo para estudios con 1 artista. Si tu equipo crece, podés pasar al plan Pro o Studio en cualquier momento."

  4. **¿Mis datos y los de mis clientes están seguros?**  
     "Absolutamente. Negroni usa arquitectura multi-tenant: los datos de cada estudio están completamente aislados. Toda la comunicación va por HTTPS y las contraseñas se almacenan con cifrado bcrypt."

  5. **¿Puedo cancelar mi suscripción en cualquier momento?**  
     "Sí. No hay contratos de permanencia. Podés cancelar o cambiar de plan cuando quieras desde el panel de configuración de tu estudio."

  6. **¿Necesito instalar algo o funciona en el navegador?**  
     "Negroni funciona 100% en el navegador, sin instalación. También podés agregarlo a la pantalla de inicio de tu celular como una app (PWA)."

- [x] CTA al final de la sección: "¿Tenés otra pregunta? [Escribinos]" con link a email de soporte

---

## Diseño y UX

- Fondo de sección neutro (mismo o diferente al de la sección anterior para generar separación visual)
- Cada item de FAQ separado por una línea divisoria sutil
- La pregunta en texto semibold, la respuesta en weight normal y color levemente más claro
- Animación con `transition-all` de TailwindCSS o `max-height` para el accordion

---

## Notas Técnicas

- Componente: `site/src/features/landing/faq-section.tsx`
- Componente hijo: `site/src/components/ui/accordion.tsx` (accordion genérico reutilizable)
- Datos en: `site/src/features/landing/data/faq.ts`
- Estructura del objeto FAQ:
  ```ts
  interface FaqItem {
    question: string
    answer: string
  }
  ```
- Estado del accordion manejado con `useState` local (qué ítem está abierto por índice o id)
- No usar librerías externas de accordion — implementar con estado React + transición CSS

---

## Dependencias

- Ninguna dependencia bloqueante

---

## Definition of Done

- [x] 6 preguntas renderizadas en accordion funcional
- [x] Solo una pregunta abierta a la vez
- [x] Animación de apertura/cierre fluida
- [x] CTA de contacto al final con email configurado
- [x] Responsive validado en mobile (375px) y desktop (1280px+)
- [x] Sin errores de TypeScript ni ESLint
- [x] PR aprobado
