<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

# Agent Rules — IEEE ComSoc PUCP

> Instrucciones para cualquier agente de IA que trabaje en este proyecto.

## Idioma

- Todo el código, comentarios, nombres de variables, componentes y commits
  van en **español**, salvo palabras técnicas sin traducción directa (slug,
  hook, layout, middleware, etc.).
- Los archivos de configuración (`next.config.ts`, `tsconfig.json`,
  `package.json`) usan las claves inglesas que exige cada herramienta.

## Stack y versiones

| Tecnología | Versión | Nota |
|------------|---------|------|
| Next.js | 16 (App Router) | Turbopack en dev. **No** usar Pages Router. |
| React | 19 | Server Components por defecto. |
| TypeScript | 5 | Strict mode. |
| Tailwind CSS | 4 | `@theme` en `globals.css`, **no** `tailwind.config`. |
| Prisma | 6 | `engineType = "client"` con `@prisma/adapter-pg`. **No** subir a v7 sin revisar breaking changes. |
| Auth.js | v5 beta (`next-auth@5.0.0-beta.32`) | JWT, sin tabla de sesiones. |
| GSAP | 3.15 | Plugins: SplitText, ScrambleText, ScrollTrigger. Licencia de club. |
| react-three-fiber | 9 | Solo para el hero 3D. |

## Convenciones de código

### Archivos y carpetas

```
src/app/            → Páginas (App Router)
src/components/     → Componentes reutilizables
src/components/efectos/ → Componentes con animación (GSAP, R3F)
src/content/        → Textos estáticos de la landing
src/lib/            → Lógica de negocio, acceso a datos, utilidades
prisma/             → Schema y migraciones
public/             → Assets estáticos (imágenes, favicon)
```

### Nombres

- **Componentes**: PascalCase en español (`TituloHero`, `NoticiaFila`, `EstadoConvocatoria`)
- **Archivos de componente**: PascalCase (`TituloHero.tsx`)
- **Archivos de utilidad**: camelCase (`format.ts`, `data.ts`)
- **Variables y funciones**: camelCase en español (`formatearFecha`, `getAreas`, `modoEjemplo`)
- **Constantes**: UPPER_SNAKE_CASE (`HERO`, `STATS`, `NAV`)
- **CSS clases personalizadas**: minúsculas con guiones en español (`boton-primario`, `panel-codigo`, `barra-neon`)
- **Tokens de color**: español (`--color-papel`, `--color-acento`, `--color-tiza`)

### Componentes

- `"use client"` solo cuando el componente necesita hooks o eventos del navegador.
- Respetar `prefers-reduced-motion` en toda animación: usar `gsap.matchMedia()`.
- Server Components para cualquier cosa que lea datos. Pasar datos al cliente
  como props, nunca importar Prisma en un archivo `"use client"`.
- Formularios: validar con Zod en el server action; Turnstile para antispam.

### Estilos

- **Usar los tokens de `globals.css`** (`@theme`). Nunca escribir un color hex
  directamente en un componente; usar las clases Tailwind generadas (`bg-papel`,
  `text-acento`, `border-linea`).
- **Clases CSS personalizadas** (`.boton`, `.tarjeta`, `.etiqueta`, etc.) van
  en `@layer components` dentro de `globals.css`. No crear archivos CSS por
  componente.
- **No usar drop-shadows en tarjetas/paneles**: la profundidad se comunica con
  escalonamiento de color de superficie (`hielo → panel → elevado`). El único
  glow permitido es el del CTA primario.
- **Bordes redondeados**: máximo 4px en tarjetas, botones y tiles. Solo las
  pastillas de estado usan `9999px`.

### Datos

- `src/lib/data.ts` es el punto central de lectura. Devuelve datos de ejemplo
  si no hay base de datos (`modoEjemplo()`).
- Todas las páginas públicas con datos usan `export const dynamic = "force-dynamic"`.
- Las acciones de escritura van en archivos `actions.ts` junto a la página.

### Accesibilidad

- Toda página tiene un `<h1>` único.
- Enlaces de ancla para skip navigation (`<a href="#contenido" className="saltar">`).
- `aria-label` en navegaciones y elementos interactivos sin texto visible.
- `aria-hidden="true"` en decoraciones (iconos, ilustraciones, flechas).
- Contraste mínimo WCAG AA entre texto y fondo.

## Lo que NO hacer

- No instalar librerías de UI (shadcn, Radix, Chakra). El sistema de diseño es
  propio y vive en `globals.css`.
- No agregar colores fuera de la paleta del `@theme`.
- No usar `getServerSideProps` ni `getStaticProps` (API de Pages Router).
- No crear endpoints API públicos; usar Server Actions para mutaciones.
- No almacenar secretos en el código; todo va en `.env`.
- No cambiar la estructura de carpetas sin actualizar este archivo.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
