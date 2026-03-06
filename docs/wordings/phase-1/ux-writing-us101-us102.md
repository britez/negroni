# UX Writing — Revisión de textos · Phase 1 (US-101 + US-102)

> **Autor:** UX Writing  
> **Fecha:** Marzo 2026  
> **Alcance:** Registro de Founder (US-101) + Login (US-102)  
> **Estado:** Aprobado — listo para implementar

---

## Resumen de cambios aplicados

Durante la revisión de las USs de Phase 1 se detectaron problemas de:
- **Tecnicismos en copy visible** (la palabra "slug" expuesta al usuario)
- **Seguridad de enumeración** (un mensaje revelaba que un email existe en la base)
- **Tono inconsistente** con la voz de Negroni ("Debe tener..." vs. imperativo cercano)
- **Redacción redundante** en mensajes de error
- **Terminología de UI** poco familiar para el público objetivo

Los cambios se aplicaron directamente en los archivos de US correspondientes.  
Este documento sirve como referencia consolidada para el equipo de frontend.

---

## 1. US-101 — Registro de Founder

### 1.1 Mensajes de error del formulario de registro

| Situación | Código HTTP | Mensaje al usuario | Ubicación |
|---|---|---|---|
| Email ya registrado | `409` | `"Ya existe una cuenta con ese email. ¿Querés iniciar sesión?"` + link a `/login` | Debajo del campo email |
| Nombre de estudio ya en uso | `409` | `"Ese nombre de estudio ya está en uso. Probá con una variación, por ejemplo agregando tu ciudad."` | Debajo del campo de dirección web |
| Validación de campos | `400` | Mensajes inline por campo (ver Zod schema) | Debajo de cada campo |
| Demasiados intentos | `429` | `"Demasiados intentos. Esperá unos minutos e intentá de nuevo."` | Banner/toast superior |
| Error del servidor | `500` | `"Algo no salió bien de nuestro lado. Intentá de nuevo o escribinos a hola@negroni.app"` | Banner inferior del form |

> **Por qué cambió el 409 de slug:** la versión anterior decía "Ese nombre ya está en uso. Probá modificando el slug de tu estudio." — la palabra **"slug"** es un tecnicismo que el dueño de un estudio de tattoo no maneja. Se reemplazó por una instrucción concreta y en lenguaje natural.

### 1.2 Mensajes inline de validación de contraseña (Zod)

Voz: imperativo cercano, no "Debe...". Los mensajes que da Zod son los que el usuario lee.

| Regla | Mensaje actual en Zod | Mensaje propuesto |
|---|---|---|
| Min 8 chars | `'Al menos 8 caracteres'` ✅ | Mantener |
| Una mayúscula | `'Debe tener al menos una mayúscula'` | `'Agregá al menos una letra mayúscula'` |
| Un número | `'Debe tener al menos un número'` | `'Agregá al menos un número'` |

### 1.3 Campo "Dirección web del estudio" (slug)

El campo era llamado "URL de tu estudio" en el borrador. "URL" es comprensible pero frío y técnico. Se reemplaza por "Dirección web de tu estudio", que conecta mejor con el concepto desde el punto de vista del dueño del estudio.

| Elemento | Texto |
|---|---|
| **Label** | `Dirección web de tu estudio` |
| **Prefix visual (no editable)** | `negroni.app/` |
| **Helper text (siempre visible)** | `Así te van a encontrar tus clientes: negroni.app/tu-estudio` |
| **Helper cuando está auto-generado** | `Generada automáticamente desde el nombre. Podés editarla.` |
| **Hint de formato** | `Solo letras minúsculas, números y guiones. Sin espacios ni caracteres especiales.` |

> **Nota:** el género del helper "Generada automáticamente" es femenino porque refiere a "la dirección" (femenino en español). Pequeño detalle que muestra cuidado con el idioma.

### 1.4 Indicador de fortaleza de contraseña

| Nivel | Condición | Label | Color |
|---|---|---|---|
| Débil | < 8 chars, sin mayúscula o sin número | `Contraseña débil` | Rojo |
| Regular | ≥ 8 chars + mayúscula + número | `Contraseña regular` | Amarillo |
| Fuerte | Regular + ≥ 1 carácter especial | `Contraseña fuerte` | Verde |

> **Por qué cambió "Aceptable" → "Regular":** "Contraseña aceptable" suena a un jefe de IT dando aprobación a regañadientes. "Regular" es más natural en el español rioplatense para indicar "cumple pero puede mejorar". Los tres niveles (Débil / Regular / Fuerte) son simétricos y claros.

---

## 2. US-102 — Login

### 2.1 Mensajes de error del formulario de login

| Situación | Código HTTP | `code` | Mensaje al usuario | Ubicación |
|---|---|---|---|---|
| Credenciales incorrectas | `401` | genérico | `"El email o la contraseña no son correctos."` | Banner dentro del form |
| Sin estudio activo | `401` | `NO_ACTIVE_STUDIO` | `"No podemos acceder a tu cuenta en este momento. Escribinos a hola@negroni.app y te ayudamos."` | Banner dentro del form |
| Demasiados intentos | `429` | — | `"Demasiados intentos seguidos. Esperá unos minutos e intentá de nuevo."` | Banner dentro del form |
| Error del servidor | `500` | — | `"Algo no salió bien. Intentá de nuevo o escribinos a hola@negroni.app"` | Banner dentro del form |

### ⚠️ Corrección crítica de seguridad — Mensaje `NO_ACTIVE_STUDIO`

La versión original del mensaje era:
> _"Tu cuenta existe pero no está asociada a ningún estudio activo."_

**Este mensaje viola la regla anti-enumeración.** Al decir "Tu cuenta existe pero...", se le está confirmando al usuario (o a un atacante) que el email está registrado en la base de datos. Un actor malicioso puede probar emails masivamente y saber cuáles están registrados.

La regla aplica a **todos** los errores del login, no solo al 401 genérico:

✅ **Correcto:** `"No podemos acceder a tu cuenta en este momento."` — neutro, no confirma ni niega.  
❌ **Incorrecto:** `"Tu cuenta existe pero..."` — confirma que el email está en la base.  
❌ **Incorrecto:** `"Email no registrado"` — confirma que el email NO está en la base.

### 2.2 Estados del botón de login

| Estado | Texto |
|---|---|
| Idle | `Entrar` |
| Loading | `Entrando...` |
| Error | `Entrar` (vuelve al estado inicial; el error se muestra en el banner) |

### 2.3 Silent refresh — texto de carga

Al recargar la app, el sistema intenta renovar el token silenciosamente. El usuario ve un spinner.

| Momento | Texto |
|---|---|
| Primeros 3 segundos | Sin texto (solo spinner) |
| Si tarda más de 3 segundos | `Cargando tu estudio...` |

> **Por qué cambió "Verificando tu sesión..." → "Cargando tu estudio...":** "Verificando tu sesión" suena a que algo puede salir mal (tono IT/soporte). "Cargando tu estudio" es positivo, orientado al destino del usuario, y consistente con el lenguaje del producto donde la unidad central es el estudio.

---

## 3. Reglas de escritura para el equipo de frontend

Estas reglas aplican a cualquier string que se agregue en Phase 1 más allá de los definidos aquí:

### Errores de formulario
- No culpar al usuario: `"Ingresá un email válido"` > `"Email inválido"`
- Ser específico: `"Agregá al menos una letra mayúscula"` > `"Contraseña débil"`
- Dar salida cuando es posible: si el error tiene solución alternativa (ej: ya tiene cuenta), indicarla con un link

### Seguridad y enumeración
- **Nunca confirmar** si un email/usuario existe o no en mensajes de error de auth
- En caso de duda, usar siempre el mensaje genérico y derivar a soporte

### Estados de carga
- Orientar al resultado, no al proceso técnico: `"Cargando tu estudio..."` > `"Verificando sesión..."`
- Si hay un estado loading y un estado success del mismo CTA, usar la misma raíz verbal: `"Entrar"` → `"Entrando..."` ✅ / `"Entrar"` → `"Iniciando sesión..."` ❌

### Tecnicismos a evitar en copy visible
| Término técnico | Alternativa |
|---|---|
| slug | dirección web, URL del estudio |
| token / refresh token | sesión |
| ERP | plataforma, sistema de gestión |
| multi-tenant | (nunca visible al usuario) |
| bcrypt / HTTPS | (mencionar solo en FAQ con lenguaje simplificado) |

---

*Documento de referencia para Phase 1 · Negroni UX Writing*  
*Revisión siguiente: US-103 (Invitación de artistas) y onboarding del panel*
