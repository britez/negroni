# US-002 — Features Section

**Fase:** 0 — Landing & Presencia SaaS  
**Módulo:** `site` — Landing Page  
**Prioridad:** 🔴 Crítica  
**Estimación:** 2 puntos  
**Estado:** ✅ Implementada — commit `feat(site): add FeaturesSection` (rama `main`)

---

## Historia de Usuario

> **Como** visitante que ya leyó el hero,  
> **quiero** ver un resumen visual de las características principales de Negroni,  
> **para** entender qué módulos incluye y evaluar si cubre las necesidades de mi estudio.

---

## Contexto

Luego del hero, el visitante necesita validar que el producto tiene todo lo que busca. Esta sección convierte el interés inicial en intención de registro. Cada feature debe conectar con un pain point real del dueño de estudio: turnos caóticos, falta de historial del cliente, finanzas informales, sin portfolio.

---

## Criterios de Aceptación

- [x] Título de sección: **"Todo lo que tu estudio necesita"**
- [x] Subtítulo opcional: "De la agenda al portfolio, en una sola plataforma"
- [x] Mínimo 6 features, una card por módulo:
  - 🗓️ **Agenda inteligente** — "Turnos por artista, con confirmación automática al cliente"
  - 👤 **CRM de clientes** — "Ficha completa con historial, fotos, alergias y preferencias"
  - 💰 **Control de pagos** — "Señas, pagos y comisiones por artista en tiempo real"
  - 🎨 **Gestión de artistas** — "Invitá a tu equipo por email y configurá sus comisiones"
  - 🖼️ **Portfolio digital** — "Galería pública por artista y estudio, compartible con clientes"
  - 📊 **Reportes y métricas** — "Dashboard con el rendimiento de tu negocio en tiempo real"
- [x] Cada card tiene: ícono (emoji o SVG), título y descripción breve (máx. 2 líneas)
- [x] Layout responsive: 1 columna en mobile, 2 en tablet, 3 en desktop
- [x] Sin scroll horizontal en ningún breakpoint

---

## Diseño y UX

- Cards con borde sutil, fondo ligeramente diferenciado del background
- Íconos en color de acento (naranja/ámbar de Negroni)
- Hover state sutil en desktop (elevación o borde coloreado)
- Espaciado generoso entre cards

---

## Notas Técnicas

- Componente: `site/src/features/landing/features-section.tsx`
- Las features se definen como un array de objetos en el mismo archivo o en `site/src/features/landing/data/features.ts`
- Estructura del objeto feature:
  ```ts
  interface Feature {
    icon: string        // emoji o nombre de icono
    title: string
    description: string
  }
  ```
- Usar grid de TailwindCSS: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`

---

## Dependencias

- Ninguna dependencia bloqueante
- El diseño de íconos puede alinearse con el sistema de íconos que se defina en US-008 (Footer) o UI base

---

## Definition of Done

- [x] Todas las features renderizadas con ícono, título y descripción
- [x] Responsive validado en mobile (375px), tablet (768px) y desktop (1280px+)
- [x] Sin errores de TypeScript ni ESLint
- [x] PR aprobado

---

## Notas de implementación

- Datos en `src/features/landing/data/features.ts` como array `FEATURES` con interfaz `Feature { id, icon, title, description }`.
- `FeatureCard` recibe una `Feature` como prop; grid en `FeaturesSection` con `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`.
- Tests unitarios: 60 tests (data + card + section), 100% de cobertura.
