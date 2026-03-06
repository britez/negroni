# US-013 — UX Writing: Copys y Microcopy de la Landing

**Estado:** ✅ Implementado  
**Fase:** 0 — Landing & Presencia SaaS  
**Módulo:** `site` — Todos los componentes de landing y auth  
**Prioridad:** 🔴 Crítica  
**Estimación:** 3 puntos  
**Fuente:** [`/docs/wordings/phase-0/ux-writing-proposal.md`](../../wordings/phase-0/ux-writing-proposal.md)

---

## Historia de Usuario

> **Como** equipo de frontend implementando la landing de Negroni,  
> **quiero** aplicar los textos y microcopy definidos por UX Writing en cada componente,  
> **para** que la voz de marca sea consistente, cercana y orientada a la conversión desde el primer deploy.

---

## Contexto

El equipo de UX Writing entregó una propuesta completa de textos para toda la Fase 0. Esta historia centraliza la implementación de esos cambios. Los copys **no son detalles secundarios** — el H1 del hero, el CTA del formulario y los estados de éxito/error impactan directamente la tasa de conversión.

### Principios que guían todos los textos

- **Tuteo rioplatense** siempre: `tenés`, `empezá`, `hacé`. Nunca "tú" ni "usted".
- **CTAs en imperativo cercano o infinitivo**: "Empezar", "Quiero mi lugar" — nunca "Click aquí".
- **Sin términos técnicos** en copy visible: no "ERP", no "CRM", no "multi-tenant".
- **Mayúsculas solo** en inicio de oración y nombres propios. No title case inglés.
- **Mensajes de error y éxito humanos**: no culpan al usuario, generan confianza.

---

## Cambios por componente

> La columna **Acción** indica si el valor viene de las US de cada sección o si es un cambio específico de esta US.  
> Esta US **no crea componentes** — los componentes los crean las US-001 al US-012. Esta US define los textos que deben usarse al implementarlos.

---

### 13.1 Navbar — `components/shared/navbar.tsx`

| Elemento | ❌ No usar | ✅ Usar |
|---|---|---|
| Nav link | `Funcionalidades` | `Cómo funciona` |
| Nav link | `Precios` | `Planes` |
| Nav link | `FAQ` | `Preguntas frecuentes` |
| CTA secundario | `Iniciar sesión` | `Entrar` |
| CTA primario | `Registrarse` | `Empezar gratis` |
| `aria-label` hamburguesa | `Abrir menú` | `Abrir menú de navegación` |

> ℹ️ El cambio de "Precios" → "Planes" implica también actualizar el texto del anchor `#pricing` si se usa como label visible en algún otro componente.

---

### 13.2 Hero Section — `features/landing/hero-section.tsx`

**Textos a implementar:**

```
H1 (línea 1):  Tu estudio de tattoo,
H1 (span destacado):  finalmente bajo control

Párrafo:  Agenda, clientes, pagos y portfolio en un solo lugar.
          Sin planillas, sin WhatsApp, sin caos.

CTA primario:   Quiero acceso anticipado
CTA secundario: Ver planes
```

**Criterios:**
- [x] El span destacado del H1 lleva el color de acento (`brand-500`) y/o estilo distinto (cursiva, peso)
- [x] El párrafo se renderiza en dos líneas como se indica, usando `<br />` o texto natural que rompa en ese punto
- [x] El CTA primario "Quiero acceso anticipado" hace scroll a `#early-access`
- [x] El CTA secundario "Ver planes" hace scroll a `#pricing`

---

### 13.3 Features Section — `features/landing/features-section.tsx` + `data/features.ts`

**Heading:**

```
H2:       Todo lo que un estudio de tattoo necesita
Subtítulo: Desde la agenda hasta el portfolio. Sin apps extras, sin Excel.
```

**Cards — datos en `data/features.ts`:**

| `key` | `title` | `description` |
|---|---|---|
| `agenda` | `Agenda inteligente` | `Turnos por artista. El cliente recibe confirmación automática sin que hagas nada.` |
| `clients` | `Historial de clientes` | `Todo sobre cada cliente en un solo lugar: sesiones, fotos, alergias y gustos.` |
| `payments` | `Pagos y comisiones` | `Registrá señas y pagos. Calculá comisiones por artista automáticamente.` |
| `artists` | `Tu equipo, conectado` | `Invitá artistas por email. Cada uno gestiona su agenda y portfolio de forma independiente.` |
| `portfolio` | `Portfolio digital` | `Galería pública para cada artista. Ideal para mandar a clientes antes de una sesión.` |
| `reports` | `Reportes del negocio` | `Cuánto facturó cada artista, qué sesiones se perdieron, qué días son más ocupados.` |

> ⚠️ El título `Historial de clientes` reemplaza a "CRM de clientes". El término "CRM" no debe aparecer en ningún texto visible al usuario final.

---

### 13.4 Pricing Section — `features/landing/pricing-section.tsx` + `data/plans.ts`

**Heading:**

```
H2:        Elegí el plan de tu estudio
Subtítulo: Empezá gratis, sin tarjeta. Crecé a tu ritmo.
Nota legal: Precios en pesos argentinos (ARS). Podés cambiar de plan cuando quieras.
```

**CTAs y taglines por plan** — agregar campo `tagline` al tipo `Plan`:

```ts
// types o data/plans.ts
interface Plan {
  // ... campos existentes
  tagline?: string   // ← nuevo campo
}
```

| Plan | `ctaLabel` | `tagline` |
|---|---|---|
| Free | `Empezar gratis` | `Para estudios con 1 artista. Sin límite de tiempo.` |
| Pro ⭐ | `Quiero el Pro` | `Para estudios en crecimiento. El más elegido.` |
| Studio | `Quiero el Studio` | `Para estudios grandes con múltiples artistas.` |
| Enterprise | `Hablemos` | `Para cadenas o franquicias. A medida.` |

- [x] El `tagline` se renderiza debajo del nombre del plan, antes del precio, en texto pequeño y con menor opacidad

---

### 13.5 Testimonials Section — `features/landing/testimonials-section.tsx`

**Heading:**

```
H2:        Estudios que ya trabajan con Negroni
Subtítulo: El desorden también tiene solución.
```

> Los quotes de los testimonios placeholder se mantienen con su contenido actual. El `// TODO` en `data/testimonials.ts` ya indica que serán reemplazados con testimonios reales en Fase 1, siguiendo la fórmula: `[problema anterior] → [cambio concreto] → [resultado tangible]`.

---

### 13.6 Early Access Section — `features/landing/early-access-section.tsx`

> ℹ️ Esta sección envuelve al formulario (US-005). El heading vive en el componente contenedor, no en el form.

```
H2:    Unite a los primeros estudios en Negroni
Párrafo: Los primeros 50 estudios entran gratis. Sin tarjeta. Sin compromiso.
         Una vez que abramos, te avisamos antes que a nadie.
```

- [x] La sección tiene `id="early-access"` para que los anchors del Hero y Navbar apunten correctamente

---

### 13.7 Early Access Form — `features/landing/early-access-form.tsx`

| Elemento | ✅ Texto a implementar |
|---|---|
| Placeholder email | `hola@mi-estudio.com` |
| Placeholder nombre estudio | `Black Mamba Tattoo Studio` |
| CTA button (idle) | `Quiero mi lugar` |
| CTA button (loading) | `Anotando tu estudio...` |
| Success title | `¡Listo! Sos parte de la lista.` |
| Success body | `Seguinos en Instagram para saber cuándo abrimos. Somos ` + link `@negroni.app` |
| Error message | `Algo salió mal. Intentá de nuevo o escribinos a hola@negroni.app` |

- [x] El link `@negroni.app` en el success body abre `https://instagram.com/negroniapp` en nueva pestaña (`target="_blank" rel="noopener noreferrer"`)
- [x] El email `hola@negroni.app` en el error message abre el cliente de correo (`href="mailto:hola@negroni.app"`)

---

### 13.8 FAQ Section — `features/landing/faq-section.tsx` + `data/faq.ts`

**Heading:**

```
H2:        Preguntas frecuentes
Subtítulo: Todo lo que querés saber antes de arrancar
CTA inferior: ¿No encontrás lo que buscás? Escribinos a hola@negroni.app
```

> ⚠️ **Bug de estilo:** el H2 original dice "Preguntas Frecuentes" (title case). Debe ser "Preguntas frecuentes". Corregir.

**Preguntas — cambios en `data/faq.ts`:**

| ID | Pregunta actual | Pregunta propuesta |
|---|---|---|
| `invite-artists` | `¿Qué pasa cuando invito a un artista?` | `¿Cómo invito artistas a mi estudio?` |
| `data-security` | `¿Mis datos y los de mis clientes están seguros?` | `¿Qué tan seguros están mis datos y los de mis clientes?` |
| `install` | `¿Necesito instalar algo o funciona en el navegador?` | `¿Hay que instalar algo?` |

**Respuesta de `data-security` — reemplazar completa:**

```
Sí, completamente. Los datos de cada estudio están aislados entre sí — un artista
de otro estudio nunca puede ver los tuyos. Toda la comunicación va por HTTPS y las
contraseñas se guardan con cifrado bcrypt.
```

---

### 13.9 Footer — `components/shared/footer.tsx`

| Elemento | ❌ No usar | ✅ Usar |
|---|---|---|
| Tagline | `ERP para estudios de tatuaje` | `La plataforma para estudios de tatuaje` |

> ⚠️ El término "ERP" no debe aparecer en ningún texto visible del footer ni de la landing. Solo puede aparecer en meta tags internos o documentación técnica.

---

### 13.10 Login Page — `pages/login-page.tsx` + `features/auth/login-form.tsx`

| Elemento | ❌ No usar | ✅ Usar |
|---|---|---|
| H1 | `Bienvenido de vuelta` | `Hola de nuevo` |
| Subtítulo | `Ingresá a tu panel de Negroni` | `Entrá a tu estudio` |
| CTA button (idle) | `Iniciar sesión` | `Entrar` |
| CTA button (loading) | `Iniciando sesión...` | `Entrando...` |
| Success/placeholder state | `Próximamente disponible. ¡Registrate para el early access!` | `Todavía no estamos abiertos, pero guardamos tu lugar. Anotate en la lista de espera y avisamos cuando abramos.` + CTA a `/#early-access` |

**Textos que NO cambian:**
- `¿No tenés cuenta? Registrá tu estudio` ✅
- `¿Olvidaste tu contraseña?` ✅

---

### 13.11 Register Page — `pages/register-page.tsx` + `features/auth/register-form.tsx`

| Elemento | ❌ No usar | ✅ Usar |
|---|---|---|
| Subtítulo | `Empezá a gestionar tu estudio de tatuaje hoy` | `Es gratis para empezar. Sin tarjeta de crédito.` |
| Placeholder contraseña | `Mínimo 8 caracteres` | `Al menos 8 caracteres` |
| Placeholder nombre estudio | `Nombre de tu estudio` | `Black Mamba Tattoo, Inkside...` |
| Label checkbox | `Acepto los términos y condiciones` | `Leí y acepto los términos y condiciones` |
| Success title | `¡Gracias! Te contactaremos pronto.` | `¡Ya estás en la lista!` |
| Success body | `Revisá tu casilla de correo para los próximos pasos.` | `Cuando abramos, sos de los primeros en saber. Mientras tanto, seguinos en Instagram: @negroni.app` |
| Footer del form | `¿Ya tenés cuenta? Iniciar sesión` | `¿Ya tenés cuenta? Entrá acá` |

**Textos que NO cambian:**
- `Creá tu estudio en Negroni` (H1) ✅
- `Crear mi estudio` (CTA) ✅
- `Creando estudio...` (loading state) ✅
- Placeholder email `hola@mi-estudio.com` ✅

---

## Textos que NO cambiar en ningún componente

Los siguientes textos están bien escritos y deben mantenerse exactamente como están, aunque algún componente pudiera tener una variante diferente:

| Texto | Dónde aparece |
|---|---|
| `Empezá gratis. Escalá cuando lo necesites.` | Pricing — subtítulo original (si se mantiene la alternativa) |
| `Crear mi estudio` | Register — CTA button |
| `Creando estudio...` | Register — loading state |
| `¿No tenés cuenta? Registrá tu estudio` | Login — footer del form |
| `¿Olvidaste tu contraseña?` | Login |
| `hola@mi-estudio.com` | Early access form y register form |
| `Black Mamba Tattoo Studio` | Early access form placeholder |

---

## Notas para implementación

1. **Orden recomendado:** implementar los textos de 🔴 alta prioridad primero (Hero, Early Access Form, Navbar CTAs), ya que son los que más impactan la conversión.
2. **Strings centralizados:** los textos de cada sección deben vivir en sus archivos `data/*.ts` o como constantes en el componente — nunca hardcodeados inline sin contexto.
3. **No mezclar con lógica:** si un componente no está creado aún, los textos de esta US se aplican al momento de crearlo (no requiere refactor).
4. **Validar en context real:** revisar los textos renderizados en el browser antes de marcar como done — los copys pueden verse distintos en pantalla que en el documento.

---

## Dependencias

- US-001 al US-012 — esta US define los textos que esas US deben implementar; puede ejecutarse en paralelo o aplicarse sección a sección a medida que se crean los componentes

---

## Definition of Done

- [ ] Navbar: todos los labels y aria-labels actualizados
- [ ] Hero: H1, párrafo y CTAs con textos propuestos
- [ ] Features: H2, subtítulo y las 6 cards con title + description actualizados
- [ ] Pricing: H2, subtítulo, nota legal, CTAs por plan y campo `tagline` implementado
- [ ] Testimonials: H2 y subtítulo actualizados
- [ ] Early Access Section: H2 y párrafo actualizados, `id="early-access"` presente
- [ ] Early Access Form: todos los estados (idle, loading, success, error) con textos propuestos
- [ ] FAQ: H2 en minúscula correcta, 3 preguntas reformuladas, respuesta de seguridad actualizada
- [ ] Footer: tagline sin "ERP"
- [ ] Login: H1, subtítulo, CTA, loading y placeholder state actualizados
- [ ] Register: subtítulo, placeholders, checkbox label y success state actualizados
- [ ] Revisión visual en browser de todos los textos en mobile y desktop
- [ ] Sin "ERP" ni "CRM" en ningún texto visible al usuario final
- [ ] Sin "tú" ni "usted" — solo tuteo rioplatense
- [ ] PR aprobado con sign-off de UX Writing
