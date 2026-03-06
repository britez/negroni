# US-008 — Footer ✅

**Fase:** 0 — Landing & Presencia SaaS  
**Módulo:** `site` — Layout Global  
**Prioridad:** 🟡 Media  
**Estimación:** 1 punto  
**Estado:** ✅ Implementado

---

## Historia de Usuario

> **Como** visitante que llegó al final de la landing page,  
> **quiero** encontrar links a políticas legales, redes sociales y formas de contacto,  
> **para** acceder a información adicional o seguir a Negroni en redes sin tener que buscarlo.

---

## Contexto

El footer es el cierre visual de la landing y tiene un rol práctico y legal. Además de los links estándar, refuerza la identidad de marca de Negroni. Las páginas de Términos y Privacidad serán placeholders en Fase 0 con contenido básico.

---

## Criterios de Aceptación

- [x] Logo de Negroni (texto o imagen) en el sector izquierdo o centrado
- [x] Tagline breve bajo el logo: "ERP para estudios de tatuaje"
- [x] Links de navegación legal:
  - "Términos y condiciones" → `/legal/terms`
  - "Política de privacidad" → `/legal/privacy`
  - "Contacto" → `mailto:hola@negroni.app`
- [x] Íconos de redes sociales con links (pueden ser `#` placeholder en Fase 0):
  - Instagram
  - Twitter / X
  - LinkedIn
- [x] Texto de copyright: **"© 2026 Negroni. Todos los derechos reservados."**
- [x] Separador visual entre la landing y el footer
- [x] Responsive: layout de 1 columna en mobile, 3 columnas en desktop

---

## Páginas Legales (Placeholder)

Las siguientes páginas se crean en Fase 0 como placeholders con contenido básico:

### `/legal/terms`
- Título: "Términos y Condiciones"
- Contenido mínimo: fecha de última actualización, descripción general del servicio, cláusulas básicas de uso
- Nota visible: "Documento en revisión legal. Versión final disponible antes del lanzamiento oficial."

### `/legal/privacy`
- Título: "Política de Privacidad"
- Contenido mínimo: qué datos se recopilan, cómo se usan, cómo contactar para ejercer derechos ARCO
- Nota visible: "Documento en revisión legal. Versión final disponible antes del lanzamiento oficial."

---

## Diseño y UX

- Fondo oscuro (mismo tono que el header/hero para dar continuidad)
- Íconos de redes sociales con hover state (opacidad o cambio de color)
- Links con hover underline
- Copyright en texto pequeño y con baja opacidad

---

## Notas Técnicas

- Componente: `site/src/components/shared/footer.tsx`
- Páginas legales: `site/src/pages/terms-page.tsx` y `site/src/pages/privacy-page.tsx`
- Los links de redes sociales se pueden configurar en una constante en `site/src/utils/social-links.ts`:
  ```ts
  export const SOCIAL_LINKS = {
    instagram: 'https://instagram.com/negroniapp',
    twitter: 'https://twitter.com/negroniapp',
    linkedin: 'https://linkedin.com/company/negroni',
  }
  ```
- Íconos de redes: usar SVG inline o la librería `lucide-react` si ya está en el proyecto
- El Footer se incluye en el layout principal de la landing (`App.tsx` o un `LandingLayout`)

---

## Dependencias

- US-006 (Auth Pages) — el checkbox de registro apunta a los links de Términos y Privacidad

---

## Definition of Done

- [x] Footer renderiza con logo, links, redes sociales y copyright
- [x] Páginas `/legal/terms` y `/legal/privacy` existen y son accesibles
- [x] Links de navegación funcionando correctamente
- [x] Responsive validado en mobile (375px) y desktop (1280px+)
- [x] Sin errores de TypeScript ni ESLint
- [x] PR aprobado
