# ADR-005: Refresh Token en httpOnly Cookie

**Estado:** Aceptado  
**Fecha:** Marzo 2026  
**Autores:** Tech Lead

---

## Contexto

La autenticación usa JWT con dos tokens: un `accessToken` de corta duración (15 min) y un `refreshToken` de larga duración (7 días). Necesitamos definir cómo almacena el frontend el `refreshToken` de forma segura entre sesiones.

## Decisión

El `refreshToken` se almacena en una **cookie `httpOnly` + `Secure` + `SameSite=Strict`** gestionada por el navegador. El `accessToken` vive únicamente en **memoria del frontend** (variable de estado, no `localStorage` ni `sessionStorage`).

## Motivos

### Por qué NO `localStorage`
- `localStorage` es accesible desde JavaScript. Un ataque **XSS** (Cross-Site Scripting) puede leer y exfiltrar el token en milisegundos.
- Con aplicaciones React modernas que cargan librerías de terceros (analytics, widgets), la superficie de ataque XSS es real.

### Por qué httpOnly cookie
- Una cookie `httpOnly` **no es accesible desde JavaScript**. Incluso si hay XSS, el atacante no puede leer el cookie.
- `Secure` garantiza que sólo se transmite sobre HTTPS.
- `SameSite=Strict` previene ataques **CSRF** (Cross-Site Request Forgery).

### Por qué el accessToken en memoria
- El `accessToken` tiene TTL de 15 minutos. Si se roba vía XSS, la ventana de explotación es mínima.
- Se renueva automáticamente mediante el interceptor de Axios cuando recibe un 401.

## Implementación

```
Frontend:
  - accessToken → variable en memoria (store Zustand)
  - refreshToken → httpOnly cookie (gestionado por el navegador)

Backend (NestJS):
  - POST /auth/login  → Set-Cookie: refresh_token=<jwt>; HttpOnly; Secure; SameSite=Strict
  - POST /auth/refresh → lee cookie, emite nuevo accessToken
  - POST /auth/logout  → Set-Cookie: refresh_token=; Max-Age=0 (invalida la cookie)
```

## Consecuencias

- El backend debe tener **CORS configurado** con `credentials: true` y `origin` explícito (no `*`) para que el navegador envíe las cookies cross-origin entre `app.negroni.ar` y `api.negroni.ar`.
- En desarrollo local, se debe usar `SameSite=Lax` ya que frontend (`localhost:5173`) y backend (`localhost:3000`) tienen puertos distintos.

## Alternativas consideradas

| Estrategia | Descartada por |
|---|---|
| `localStorage` para ambos tokens | Vulnerable a XSS |
| `sessionStorage` | Se pierde al cerrar la pestaña; misma vulnerabilidad XSS |
| Ambos tokens en memoria | El refresh token se pierde al recargar la página; UX inaceptable |
| httpOnly cookie para ambos tokens | Válido, pero el accessToken en memoria es más simple para el interceptor de Axios |
| **httpOnly cookie (refresh) + memoria (access)** | ✅ Seleccionado |
