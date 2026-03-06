# US-005 — Early Access Form

**Fase:** 0 — Landing & Presencia SaaS  
**Módulo:** `site` — Landing Page  
**Prioridad:** 🔴 Crítica  
**Estimación:** 3 puntos  

---

## Historia de Usuario

> **Como** founder interesado en Negroni,  
> **quiero** dejar mis datos para acceder a la plataforma antes que nadie,  
> **para** ser notificado cuando el producto esté listo y tener ventaja sobre otros estudios.

---

## Contexto

Este formulario es el **principal objetivo de conversión de la Fase 0**. Antes de que el producto esté completamente funcional, necesitamos capturar leads calificados (dueños de estudios reales) que serán los primeros usuarios cuando lancemos. Cada registro es una validación del mercado.

---

## Criterios de Aceptación

- [ ] La sección tiene un título: **"Sé el primero en probar Negroni"**
- [ ] Subtítulo: "Acceso anticipado y gratuito para los primeros 50 estudios. Sin tarjeta de crédito."
- [ ] Campos del formulario:
  - **Email** (obligatorio) — placeholder: "hola@mi-estudio.com"
  - **Nombre del estudio** (obligatorio) — placeholder: "Black Mamba Tattoo Studio"
- [ ] Botón CTA: **"Quiero acceso anticipado"** (color de acento, ancho completo en mobile)
- [ ] Validación en tiempo real (onBlur + onSubmit):
  - Email: formato válido
  - Nombre del estudio: mínimo 2 caracteres, máximo 80
  - Mensajes de error visibles debajo de cada campo
- [ ] Estado de **carga** durante el envío (botón deshabilitado + spinner)
- [ ] Estado de **éxito**: oculta el formulario y muestra mensaje: "¡Genial! Te avisamos cuando abramos. Seguinos en Instagram para novedades." con link al Instagram de Negroni
- [ ] Estado de **error**: mensaje genérico "Algo salió mal, intentá de nuevo." sin perder los datos ingresados
- [ ] El formulario es la sección visible antes del footer, con fondo de acento/diferenciado

---

## Integración Backend

Para MVP de Fase 0, usar **Resend** o **Formspree** para recibir los leads por email sin necesidad del backend NestJS (que no está scaffoldeado aún). Migrar a endpoint propio en Fase 1.

- Endpoint target (Fase 0): `POST https://formspree.io/f/{FORM_ID}` o endpoint de Resend
- Variable de entorno: `VITE_EARLY_ACCESS_FORM_URL`
- Body enviado: `{ email, studioName }`

---

## Notas Técnicas

- Componente: `site/src/features/landing/early-access-form.tsx`
- Manejo de formulario con **React Hook Form** + validación con **Zod**:
  ```ts
  const schema = z.object({
    email: z.string().email('Email inválido'),
    studioName: z.string().min(2, 'Mínimo 2 caracteres').max(80, 'Máximo 80 caracteres'),
  })
  ```
- La mutación HTTP con **React Query** (`useMutation`)
- Si se llega desde el CTA de un plan específico (`?plan=pro`), capturar el parámetro y enviarlo también en el body

---

## Dependencias

- US-001 (Hero) y US-003 (Pricing) → envían tráfico a este formulario
- `VITE_EARLY_ACCESS_FORM_URL` debe estar definida en `.env` y documentada en `.env.example`

---

## Definition of Done

- [ ] Formulario renderiza con los 2 campos y el botón CTA
- [ ] Validación con mensajes de error funcionando
- [ ] Estados de carga, éxito y error implementados
- [ ] Submit envía los datos al servicio configurado
- [ ] Variable de entorno documentada en `.env.example`
- [ ] Responsive validado en mobile (375px) y desktop (1280px+)
- [ ] Sin errores de TypeScript ni ESLint
- [ ] PR aprobado
