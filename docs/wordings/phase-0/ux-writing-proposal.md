# UX Writing — Propuesta de Copys · Phase 0 (Landing)

> **Autor:** UX Writing  
> **Fecha:** Marzo 2026  
> **Alcance:** Landing page completa + páginas de autenticación (Login / Register)  
> **Estado:** Propuesta para revisión del equipo de frontend

---

## 1. Principios de Voz y Tono

Antes de los cambios concretos, es importante definir desde dónde habla Negroni.

### Personalidad de marca

Negroni es una herramienta para gente de la tinta, no para ejecutivos corporativos. Nuestros usuarios son artistas que también dirigen un negocio, y dueños de estudio que respetan a sus artistas. El producto tiene que sonarles real, no como software genérico.

| Atributo | Lo que significa en la práctica |
|---|---|
| **Directo** | Sin rodeos. La gente del tattoo no tiene tiempo para palabrería. |
| **Cercano** | Tuteo rioplatense consistente (`tenés`, `empezá`, `hacé`). Nunca "usted". |
| **Con actitud** | Un poco de carácter. No arrogante, pero sí seguro. Como el nombre: un Negroni no le pide permiso a nadie. |
| **Concreto** | Hablar de beneficios reales. Evitar términos técnicos como "ERP" en copy visible. |
| **Humano** | Que se note que hay personas detrás. Los estados de éxito y error se leen como si te los dijera alguien. |

### Reglas de estilo

- Siempre **tuteo** (`vos` implícito). Nunca "tú" ni "usted".
- **Mayúsculas solo** en nombres propios, inicio de oración y títulos (no titles case inglés).
- Los CTAs van en **infinitivo o imperativo cercano**: "Empezar", "Elegir", "Ver planes" — no "Click aquí".
- Los **mensajes de error** no culpan al usuario: "Algo salió mal" > "Error 422".
- Los **estados vacíos y de éxito** deben generar confianza, no ansiedad.

---

## 2. Cambios por sección

---

### 2.1 Navbar

**Archivo:** `site/src/components/shared/navbar.tsx` y `mobile-menu.tsx`

#### Textos actuales → Propuesta

| Elemento | Actual | Propuesta | Motivo |
|---|---|---|---|
| Nav link | `Funcionalidades` | `Cómo funciona` | Más conversacional. "Funcionalidades" suena a lista de features corporativa. |
| Nav link | `Precios` | `Planes` | Consistencia con el heading de la sección y con la industria SaaS LATAM. |
| Nav link | `FAQ` | `Preguntas frecuentes` | Más accesible para usuarios no técnicos. En mobile especialmente. |
| CTA secundario | `Iniciar sesión` | `Entrar` | Más corto, mismo significado, fluye mejor junto al CTA primario. |
| CTA primario | `Registrarse` | `Empezar gratis` | Orientado al beneficio, no a la acción administrativa. Reduce fricción percibida. |
| `aria-label` hamburger | `Abrir menú` | `Abrir menú de navegación` | Mejora accesibilidad. |

---

### 2.2 Hero Section

**Archivo:** `site/src/features/landing/hero-section.tsx`

#### Textos actuales

```
H1: Gestiona tu estudio de tattoo desde un solo lugar
Span destacado: desde un solo lugar

Párrafo: Agenda, clientes, pagos y portfolio — todo en una sola plataforma
diseñada para estudios de tatuaje.

CTA primario: Comenzar gratis
CTA secundario: Ver planes
```

#### Propuesta

```
H1: Tu estudio de tattoo,
Span destacado: finalmente bajo control

Párrafo: Agenda, clientes, pagos y portfolio en un solo lugar.
Sin planillas, sin WhatsApp, sin caos.

CTA primario: Quiero acceso anticipado
CTA secundario: Ver planes
```

#### Alternativa (tono más aspiracional)

```
H1: El software que tu
Span destacado: estudio de tattoo merecía

Párrafo: Agenda inteligente, historial de clientes, pagos y portfolio —
todo en una plataforma pensada para la industria del tattoo.

CTA primario: Empezar gratis
CTA secundario: Ver cómo funciona
```

#### Razonamiento

- El H1 actual es descriptivo pero frío. "Desde un solo lugar" es un cliché del software B2B.
- La propuesta nombra el **problema real** que resuelve: el caos. Resonará más con alguien que hoy usa WhatsApp y hojas de cálculo.
- El CTA primario alineado con el mensaje de early access unifica la conversión en una sola narrativa.

---

### 2.3 Features Section

**Archivo:** `site/src/features/landing/features-section.tsx` y `data/features.ts`

#### Textos actuales

```
H2: Todo lo que tu estudio necesita
Subtítulo: De la agenda al portfolio, en una sola plataforma
```

#### Propuesta

```
H2: Todo lo que un estudio de tattoo necesita
Subtítulo: Desde la agenda hasta el portfolio. Sin apps extras, sin Excel.
```

#### Cards — Propuesta de microcopy

| Card actual | Title actual | Description actual | Title propuesto | Description propuesta |
|---|---|---|---|---|
| `agenda` | Agenda inteligente | Turnos por artista, con confirmación automática al cliente. | Agenda inteligente | Turnos por artista. El cliente recibe confirmación automática sin que hagas nada. |
| `clients` | CRM de clientes | Ficha completa con historial, fotos, alergias y preferencias. | Historial de clientes | Todo sobre cada cliente en un solo lugar: sesiones, fotos, alergias y gustos. |
| `payments` | Control de pagos | Señas, pagos y comisiones por artista en tiempo real. | Pagos y comisiones | Registrá señas y pagos. Calculá comisiones por artista automáticamente. |
| `artists` | Gestión de artistas | Invitá a tu equipo por email y configurá sus comisiones. | Tu equipo, conectado | Invitá artistas por email. Cada uno gestiona su agenda y portfolio de forma independiente. |
| `portfolio` | Portfolio digital | Galería pública por artista y estudio, compartible con clientes. | Portfolio digital | Galería pública para cada artista. Ideal para mandar a clientes antes de una sesión. |
| `reports` | Reportes y métricas | Dashboard con el rendimiento de tu negocio en tiempo real. | Reportes del negocio | Cuánto facturó cada artista, qué sesiones se perdieron, qué días son más ocupados. |

#### Razonamiento

- Las descripciones actuales son correctas pero abstractas. La propuesta es más concreta: habla de **qué pasa exactamente**, no de qué feature existe.
- Se reemplaza "CRM" (término técnico) por "Historial de clientes" en el título visible.
- Se agrega contexto de uso real ("Ideal para mandar a clientes antes de una sesión").

---

### 2.4 Pricing Section

**Archivo:** `site/src/features/landing/pricing-section.tsx` y `data/plans.ts`

#### Textos actuales

```
H2: Planes para cada estudio
Subtítulo: Empezá gratis. Escalá cuando lo necesites.
Nota legal: Precios en pesos argentinos. Sin tarjeta de crédito para el plan Free.
```

#### Propuesta

```
H2: Elegí el plan de tu estudio
Subtítulo: Empezá gratis, sin tarjeta. Crecé a tu ritmo.
Nota legal: Precios en pesos argentinos (ARS). Podés cambiar de plan cuando quieras.
```

#### Plans — Propuesta de microcopy

| Plan | CTA actual | CTA propuesto | Descripción propuesta (nueva) |
|---|---|---|---|
| Free | `Comenzar gratis` | `Empezar gratis` | Para estudios con 1 artista. Sin límite de tiempo. |
| Pro ⭐ | `Elegir plan` | `Quiero el Pro` | Para estudios en crecimiento. El más elegido. |
| Studio | `Elegir plan` | `Quiero el Studio` | Para estudios grandes con múltiples artistas. |
| Enterprise | `Contactar ventas` | `Hablemos` | Para cadenas o franquicias. A medida. |

**Propuesta: agregar una línea de descripción corta debajo del nombre de cada plan en el tipo `Plan`.**  
Esto requiere agregar el campo `tagline?: string` al tipo `Plan` en `data/plans.ts`.

#### Razonamiento

- "Elegir plan" como CTA es genérico y no diferencia entre planes. Los CTAs personalizados refuerzan la identidad de cada opción.
- "Hablemos" para Enterprise es más cercano y menos intimidante que "Contactar ventas".
- La nota legal reemplaza "Sin tarjeta de crédito para el plan Free" (que solo aplica a Free) por un mensaje que beneficia a todos los planes.

---

### 2.5 Testimonials Section

**Archivo:** `site/src/features/landing/testimonials-section.tsx` y `data/testimonials.ts`

> ⚠️ **Nota importante:** El código marca estos testimonios como `TODO: reemplazar con testimonios reales en Fase 1`. La propuesta de copy aplica a los textos placeholder y sienta la estructura para cuando lleguen testimonios reales.

#### Textos actuales

```
H2: Lo que dicen los estudios que ya usan Negroni
```

#### Propuesta

```
H2: Estudios que ya trabajan con Negroni
Subtítulo (nuevo): El desorden también tiene solución.
```

#### Alternativa (para cuando haya testimonios reales)

```
H2: De boca de quienes ya lo usan
```

#### Quotes — Propuesta de revisión

Los quotes actuales son buenos pero ligeramente genéricos. Para cuando se reemplacen con reales, esta es la estructura que mejor convierte:

> **Fórmula:** `[Problema anterior] → [Cambio concreto que generó Negroni] → [Resultado tangible o emocional]`

Ejemplo de quote con fórmula aplicada:
> _"Tenía todo en una libreta y tres grupos de WhatsApp. Ahora entro a Negroni y veo todo: mis turnos, los pagos pendientes, el historial de cada cliente. Me libero tiempo real para tatuar."_

#### Razonamiento

- El H2 actual es correcto pero largo (14 palabras). Se acorta manteniendo el significado.
- Agregar un subtítulo conecta emocionalmente antes de que el usuario lea los testimonios.

---

### 2.6 Early Access Section

**Archivo:** `site/src/features/landing/early-access-section.tsx`

#### Textos actuales

```
H2: Sé el primero en probar Negroni
Párrafo: Acceso anticipado y gratuito para los primeros 50 estudios. Sin tarjeta de crédito.
```

#### Propuesta

```
H2: Unite a los primeros estudios en Negroni
Párrafo: Los primeros 50 estudios entran gratis. Sin tarjeta. Sin compromiso.
         Una vez que abramos, te avisamos antes que a nadie.
```

#### Alternativa (más urgente)

```
H2: Quedan pocos lugares para el early access
Párrafo: Los primeros 50 estudios acceden gratis para siempre al plan Pro.
         Dejá tu email y te avisamos cuando abramos.
```

#### Razonamiento

- "Sé el primero" suena a clickbait. La propuesta es más honesta y directa.
- Agregar "te avisamos antes que a nadie" genera un beneficio claro para registrarse ahora vs. después.
- La alternativa usa scarcity real (50 lugares) pero solo si los números son reales. No usar si no son verificables.

---

### 2.7 Early Access Form

**Archivo:** `site/src/features/landing/early-access-form.tsx`

#### Textos actuales

| Elemento | Texto actual |
|---|---|
| Placeholder email | `hola@mi-estudio.com` |
| Placeholder studio | `Black Mamba Tattoo Studio` |
| CTA button | `Quiero acceso anticipado` |
| Loading state | `Enviando...` |
| Success title | `¡Genial! Te avisamos cuando abramos.` |
| Success body | `Seguinos en Instagram para novedades.` |
| Error message | `Algo salió mal, intentá de nuevo.` |

#### Propuesta

| Elemento | Propuesta | Motivo |
|---|---|---|
| Placeholder email | `hola@mi-estudio.com` ✅ | Perfecto. Mantener. |
| Placeholder studio | `Black Mamba Tattoo Studio` ✅ | Buen ejemplo de nombre real. Mantener. |
| CTA button | `Quiero mi lugar` | Más personal. Refuerza escasez sin mentir. |
| Loading state | `Anotando tu estudio...` | Más humano y divertido que "Enviando...". |
| Success title | `¡Listo! Sos parte de la lista.` | Confirma la acción de forma positiva y clara. |
| Success body | `Seguinos en Instagram para saber cuándo abrimos. Somos` + link `@negroni.app` | Mejora el CTA secundario, orienta la acción. |
| Error message | `Algo salió mal. Intentá de nuevo o escribinos a hola@negroni.app` | Ofrece una salida real al usuario. |

---

### 2.8 FAQ Section

**Archivo:** `site/src/features/landing/faq-section.tsx` y `data/faq.ts`

#### Textos actuales

```
H2: Preguntas Frecuentes
Subtítulo: Resolvemos tus dudas antes de empezar
CTA inferior: ¿Tenés otra pregunta? Escribinos
```

#### Propuesta

```
H2: Preguntas frecuentes
Subtítulo: Todo lo que querés saber antes de arrancar
CTA inferior: ¿No encontrás lo que buscás? Escribinos a hola@negroni.app
```

> 📌 **Nota de estilo:** "Preguntas Frecuentes" en title case es un error de estilo en español. Debe ser "Preguntas frecuentes" (solo primera letra en mayúscula). Ajustar en el componente.

#### FAQ Items — Revisión de respuestas

| Pregunta actual | Propuesta de ajuste |
|---|---|
| `¿Negroni funciona para estudios con varios artistas?` | ✅ Mantener. Pregunta clara. |
| `¿Qué pasa cuando invito a un artista?` | Cambiar a: `¿Cómo invito artistas a mi estudio?` — Más orientado a la acción. |
| `¿Puedo usar Negroni gratis para siempre?` | ✅ Mantener. Responde una duda real. |
| `¿Mis datos y los de mis clientes están seguros?` | Cambiar a: `¿Qué tan seguros están mis datos y los de mis clientes?` — La pregunta en su forma actual parece retórica. |
| `¿Puedo cancelar mi suscripción en cualquier momento?` | ✅ Mantener. |
| `¿Necesito instalar algo o funciona en el navegador?` | Cambiar a: `¿Hay que instalar algo?` — Más directa. La respuesta ya explica que funciona en el navegador. |

**Ajuste en respuesta `data-security`:**

Actual:
> _"Absolutamente. Negroni usa arquitectura multi-tenant..."_

Propuesta:
> _"Sí, completamente. Los datos de cada estudio están aislados entre sí — un artista de otro estudio nunca puede ver los tuyos. Toda la comunicación va por HTTPS y las contraseñas se guardan con cifrado bcrypt."_

Razonamiento: "Absolutamente" suena a respuesta de customer service entrenado. "Sí, completamente" es igual de enfático pero más natural en rioplatense. Además se simplifica el tecnicismo "arquitectura multi-tenant" que no le dice nada al usuario.

---

### 2.9 Footer

**Archivo:** `site/src/components/shared/footer.tsx`

#### Textos actuales

```
Tagline: ERP para estudios de tatuaje
Label redes: Seguinos
```

#### Propuesta

```
Tagline: La plataforma para estudios de tatuaje
Label redes: Seguinos en
```

> El término "ERP" es correcto técnicamente pero no lo entiende el público objetivo. Un dueño de estudio de tattoo no se identifica con ese término. "La plataforma para estudios de tatuaje" comunica lo mismo sin tecnicismos.

---

### 2.10 Login Page

**Archivo:** `site/src/pages/login-page.tsx` y `features/auth/components/login-form.tsx`

#### Textos actuales

```
H1: Bienvenido de vuelta
Subtítulo: Ingresá a tu panel de Negroni
CTA: Iniciar sesión
Loading: Iniciando sesión...
Footer: ¿No tenés cuenta? Registrá tu estudio
Olvidé contraseña: ¿Olvidaste tu contraseña?
Success state: Próximamente disponible. / ¡Registrate para el early access!
```

#### Propuesta

| Elemento | Actual | Propuesta | Motivo |
|---|---|---|---|
| H1 | `Bienvenido de vuelta` | `Hola de nuevo` | Más informal y cercano. Menos "corporativo americano". |
| Subtítulo | `Ingresá a tu panel de Negroni` | `Entrá a tu estudio` | Más corto. "Panel" suena técnico; "estudio" conecta con su mundo real. |
| CTA | `Iniciar sesión` | `Entrar` | Consistencia con el navbar. Más directo. |
| Loading | `Iniciando sesión...` | `Entrando...` | Consistencia. |
| Footer | `¿No tenés cuenta? Registrá tu estudio` ✅ | Mantener. | Muy bien escrito. |
| Olvidé contraseña | `¿Olvidaste tu contraseña?` ✅ | Mantener. | Claro y directo. |
| **Success state (placeholder)** | `Próximamente disponible. ¡Registrate para el early access!` | `Todavía no estamos abiertos, pero guardamos tu lugar. Anotate en la lista de espera y avisamos cuando abramos.` + CTA a `/#early-access` | El estado actual es brusco. La propuesta explica qué pasó y qué hacer. |

---

### 2.11 Register Page

**Archivo:** `site/src/pages/register-page.tsx` y `features/auth/components/register-form.tsx`

#### Textos actuales

```
H1: Creá tu estudio en Negroni
Subtítulo: Empezá a gestionar tu estudio de tatuaje hoy
Placeholder full name: Tu nombre completo
Placeholder email: hola@mi-estudio.com
Placeholder password: Mínimo 8 caracteres
Placeholder studio: Nombre de tu estudio
Checkbox: Acepto los términos y condiciones
CTA: Crear mi estudio
Loading: Creando estudio...
Success: ¡Gracias! Te contactaremos pronto. / Revisá tu casilla de correo para los próximos pasos.
Footer: ¿Ya tenés cuenta? Iniciar sesión
```

#### Propuesta

| Elemento | Actual | Propuesta | Motivo |
|---|---|---|---|
| H1 | `Creá tu estudio en Negroni` ✅ | Mantener. | Correcto y orientado a la acción. |
| Subtítulo | `Empezá a gestionar tu estudio de tatuaje hoy` | `Es gratis para empezar. Sin tarjeta de crédito.` | El subtítulo actual es redundante (ya saben que es un estudio de tatuaje). Este responde la primera duda que tiene el usuario: ¿me van a cobrar? |
| Placeholder full name | `Tu nombre completo` ✅ | Mantener. | |
| Placeholder password | `Mínimo 8 caracteres` | `Al menos 8 caracteres` | "Al menos" es más natural en rioplatense. |
| Placeholder studio | `Nombre de tu estudio` | `Black Mamba Tattoo, Inkside...` | Un placeholder con ejemplo real reduce la fricción de pensar qué poner. |
| Checkbox terms | `Acepto los términos y condiciones` | `Leí y acepto los términos y condiciones` | Agrega "Leí y" — pequeño detalle que aumenta la percepción de consentimiento informado. |
| CTA | `Crear mi estudio` ✅ | Mantener. | Excelente. Personal y orientado al resultado. |
| Loading | `Creando estudio...` ✅ | Mantener. | Muy bien. |
| **Success title** | `¡Gracias! Te contactaremos pronto.` | `¡Ya estás en la lista!` | "Te contactaremos pronto" genera ansiedad. ¿Cuándo? ¿Quién? La propuesta confirma sin prometer. |
| **Success body** | `Revisá tu casilla de correo para los próximos pasos.` | `Cuando abramos, sos de los primeros en saber. Mientras tanto, seguinos en Instagram: @negroni.app` | Convierte el vacío post-registro en un engagement real. |
| Footer | `¿Ya tenés cuenta? Iniciar sesión` | `¿Ya tenés cuenta? Entrá acá` | Consistencia con el cambio de "Iniciar sesión" → "Entrar". |

---

## 3. Resumen de cambios para implementar

A continuación, el listado priorizado para el equipo de frontend.

### 🔴 Alta prioridad (impactan directamente la conversión)

- [ ] **Hero H1 y párrafo** — Cambiar a propuesta orientada al problema real del usuario.
- [ ] **Early Access Section** — H2 y párrafo actualizados con urgencia y claridad.
- [ ] **Early Access Form** — CTA button, success state y error message.
- [ ] **Navbar CTAs** — `Iniciar sesión` → `Entrar` / `Registrarse` → `Empezar gratis`.

### 🟡 Media prioridad (mejoran la coherencia y voz de marca)

- [ ] **Features cards descriptions** — Todas las descripciones más concretas y con contexto de uso.
- [ ] **Pricing CTAs por plan** — CTAs personalizados por plan.
- [ ] **FAQ H2** — Corregir title case: `Preguntas frecuentes`.
- [ ] **FAQ data-security answer** — Reemplazar "Absolutamente" y simplificar tecnicismos.
- [ ] **Footer tagline** — `ERP para estudios de tatuaje` → `La plataforma para estudios de tatuaje`.
- [ ] **Register subtítulo** — Orientar al beneficio vs. descripción redundante.
- [ ] **Register success state** — Menos promesas, más engagement.

### 🟢 Baja prioridad (pulido y consistencia)

- [ ] **Login H1** — `Bienvenido de vuelta` → `Hola de nuevo`.
- [ ] **Login success state (placeholder)** — Menos brusco, más orientado.
- [ ] **Testimonials H2** — Acortar + agregar subtítulo.
- [ ] **FAQ `¿Cómo invito artistas?`** — Reformular pregunta.
- [ ] **Register checkbox terms** — Agregar "Leí y" al label.
- [ ] **Nav links** — `Funcionalidades` → `Cómo funciona`.
- [ ] **Pricing nota legal** — Ajustar para que aplique a todos los planes.

---

## 4. Textos que NO cambiar

Los siguientes textos están bien escritos y deben mantenerse:

- `Empezá gratis. Escalá cuando lo necesites.` (Pricing subtítulo — ritmo perfecto)
- `Comenzar gratis` en el plan Free de la tabla de pricing (diferente contexto al hero)
- `Crear mi estudio` (Register CTA — uno de los mejores copies del producto)
- `Creando estudio...` (loading state del register)
- `¿No tenés cuenta? Registrá tu estudio` (footer del login)
- `¿Olvidaste tu contraseña?` (login)
- El placeholder `hola@mi-estudio.com` (aparece en múltiples formularios — muy bien elegido)
- El placeholder `Black Mamba Tattoo Studio` (early access form — ejemplo con nombre real)

---

## 5. Nota sobre los testimonios

El archivo `data/testimonials.ts` tiene el comentario `// TODO: reemplazar con testimonios reales en Fase 1`. 

Cuando llegue el momento de reemplazarlos, se recomienda:

1. **Entrevistar al menos a 3 early adopters** con la fórmula: "¿Cómo manejabas X antes? ¿Qué cambió con Negroni?"
2. **Respetar el lenguaje natural** del entrevistado. No corregir el estilo, solo compactar si es necesario.
3. **Incluir ciudad + estudio** (ya están en la estructura del tipo `Testimonial`). Le da credibilidad local.
4. Los quotes deben ser **específicos**: números, situaciones concretas > adjetivos genéricos.

---

*Documento generado por UX Writing · Negroni Phase 0*  
*Próxima revisión: cuando se definan los textos para el onboarding del panel (Phase 1)*
