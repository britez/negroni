# IMPL-007 — Análisis de Implementación: FAQ Section

**Referencia US:** [US-007 — FAQ Section](../../docs/features/phase-0/US-007-faq-section.md)  
**Fase:** 0 — Landing & Presencia SaaS  
**Módulo:** `site` — Landing Page  
**Prioridad:** 🟡 Media  
**Estimación:** 2 puntos  
**Fecha de análisis:** 2026-03-06  

---

## 1. Resumen de la User Story

Sección de preguntas frecuentes orientada al Founder que reduce la barrera de conversión resolviendo dudas sobre el modelo multi-artista, seguridad de datos y planes. Las respuestas se muestran en un accordion exclusivo (solo una abierta a la vez) con animación fluida.

**Entregables mínimos:**

| Elemento | Descripción |
|---|---|
| Datos | 6 FAQ items en array tipado |
| AccordionItem | Componente UI genérico reutilizable con show/hide animado |
| FaqSection | Sección con `id="faq"` para navegación por anchor desde Navbar |
| CTA | Link `mailto:hola@negroni.app` al final de la sección |
| Integración | `FaqSection` entre `TestimonialsSection` y `EarlyAccessSection` en `LandingPage` |

---

## 2. Estructura de archivos creados

```
site/src/
├── components/
│   └── ui/
│       ├── accordion.tsx              ← AccordionItem genérico (controlled)
│       └── accordion.test.tsx         ← 10 tests
├── features/
│   └── landing/
│       ├── data/
│       │   ├── faq.ts                 ← FaqItem interface + FAQ_ITEMS array (6 items)
│       │   └── faq.test.ts            ← 6 tests de integridad de datos
│       ├── faq-section.tsx            ← sección completa con accordion exclusivo
│       └── faq-section.test.tsx       ← 14 tests
└── pages/
    └── landing.tsx                    ← actualizado: <FaqSection /> añadida
```

**Total: 30 tests nuevos** | Tests globales: 411 ✅

---

## 3. Datos — `src/features/landing/data/faq.ts`

### Tipo `FaqItem`

```ts
export interface FaqItem {
  id: string      // slug kebab-case único
  question: string
  answer: string
}
```

### Array `FAQ_ITEMS` — 6 preguntas

| id | Pregunta |
|---|---|
| `multi-artist` | ¿Negroni funciona para estudios con varios artistas? |
| `invite-artist` | ¿Qué pasa cuando invito a un artista? |
| `free-plan` | ¿Puedo usar Negroni gratis para siempre? |
| `data-security` | ¿Mis datos y los de mis clientes están seguros? |
| `cancel-subscription` | ¿Puedo cancelar mi suscripción en cualquier momento? |
| `no-install` | ¿Necesito instalar algo o funciona en el navegador? |

---

## 4. Componente `AccordionItem` — `src/components/ui/accordion.tsx`

Componente **controlled** genérico y reutilizable. No gestiona estado interno — el padre decide qué ítem está abierto.

### Props

```tsx
interface AccordionItemProps {
  title: string
  children: React.ReactNode    // contenido del panel (string o JSX)
  isOpen: boolean              // controlado externamente
  onToggle: () => void         // callback al hacer click
}
```

### Animación open/close

Se usa `max-height` con `overflow-hidden` y `transition-all duration-300 ease-in-out`:

```
cerrado: max-h-0
abierto: max-h-96 pb-5
```

> `max-h-96` (384px) es suficiente para cualquier respuesta de FAQ. Para contenidos más largos usar `max-h-screen` o `max-h-[500px]`.

### Chevron

SVG inline con clase `rotate-180` condicional + `transition-transform duration-300`. La rotación 180° indica visualmente el estado abierto.

```tsx
className={`h-5 w-5 shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
```

> **Nota de test:** El atributo `className` en elementos SVG es `SVGAnimatedString` (no `string`), por lo que los tests usan `svg.getAttribute('class')` en lugar de `svg.className`.

### Accesibilidad

- Botón: `type="button"` (evita submit), `aria-expanded={isOpen}`
- Chevron SVG: `aria-hidden="true"` (decorativo)

---

## 5. Componente `FaqSection` — `src/features/landing/faq-section.tsx`

### Estado del accordion

```tsx
const [openId, setOpenId] = useState<string | null>(null)

const toggle = (id: string) => {
  setOpenId((prev) => (prev === id ? null : id))
}
```

- `null` = todos cerrados
- `prev === id` → clic en el mismo ítem abierto lo cierra
- `prev !== id` → cierra el anterior y abre el nuevo (comportamiento exclusivo)

### Estructura JSX

```
<section id="faq" aria-labelledby="faq-headline" bg-zinc-900>
  <div max-w-3xl centrado>
    <h2 id="faq-headline">Preguntas Frecuentes</h2>
    <p>Resolvemos tus dudas antes de empezar</p>
    <div divide-y divide-zinc-800>
      {FAQ_ITEMS.map(...) → <AccordionItem isOpen={openId === item.id} onToggle={() => toggle(item.id)}>}
    </div>
    <p CTA> → <a href="mailto:hola@negroni.app">Escribinos</a> </p>
  </div>
</section>
```

### Fondo de sección

`bg-zinc-900` — una tonalidad más clara que `bg-zinc-950` del resto de la landing, genera separación visual sin contraste brusco.

### Ancho máximo

`max-w-3xl` (768px) — más angosto que el `max-w-7xl` de Features/Pricing. Los acordeones de FAQ se leen mejor en columna estrecha.

---

## 6. Integración en `landing.tsx`

```tsx
<main className="pt-16">
  <HeroSection />
  <FeaturesSection />
  <PricingSection />
  <TestimonialsSection />
  <FaqSection />       ← agregada entre Testimonials y EarlyAccess
  <EarlyAccessSection />
</main>
```

> La posición FAQ → EarlyAccess es intencional: el usuario resuelve sus dudas y luego encuentra el CTA final de conversión.

El anchor `#faq` del Navbar (US-012) ya funciona porque `FaqSection` tiene `id="faq"` en su `<section>`.

---

## 7. Criterios de Verificación (DoD técnico)

- [x] `FAQ_ITEMS` tiene exactamente 6 ítems con `id`, `question` y `answer` únicos y no vacíos
- [x] `AccordionItem` es controlled (no tiene estado interno)
- [x] `aria-expanded` refleja correctamente el estado open/closed
- [x] Animación via `max-h-0` / `max-h-96` + `transition-all duration-300`
- [x] Chevron rota 180° cuando está abierto
- [x] Solo un ítem puede estar abierto a la vez en `FaqSection`
- [x] Clic en ítem abierto lo cierra (toggle)
- [x] CTA `mailto:hola@negroni.app` renderizado al final
- [x] `section#faq` con `aria-labelledby="faq-headline"` para anchor del Navbar
- [x] `FaqSection` integrada en `LandingPage` entre Testimonials y EarlyAccess
- [x] 30 tests nuevos, 411 tests totales en verde
- [x] Sin errores de TypeScript (`strict: true`)
