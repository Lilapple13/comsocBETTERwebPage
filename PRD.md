# PRD — IEEE ComSoc PUCP · Web del Capítulo

> Sitio web del capítulo estudiantil IEEE Communications Society de la PUCP.

---

## 1. Visión

Dar al capítulo una presencia digital profesional que sirva como portal de
información, reclutamiento y comunidad. El sitio debe transmitir autoridad
técnica (IEEE/ComSoc) con identidad estudiantil, funcionar sin depender de
plataformas externas (Google Forms, Linktree) y ser mantenible por estudiantes
que rotan cada ciclo.

## 2. Usuarios

| Persona | Necesita |
|---------|----------|
| **Estudiante interesado** | Saber qué es el capítulo, qué áreas tiene, y postular cuando haya convocatoria |
| **Miembro activo** | Revisar noticias, eventos próximos y comprar en la tienda |
| **Directiva (admin)** | Gestionar convocatorias, revisar postulaciones, publicar noticias/eventos, administrar la tienda |
| **Titular del capítulo** | Todo lo anterior + gestionar el equipo de administradores |

## 3. Funcionalidades por fase

### Fase 1 — Landing y contenido ✅

- Landing con hero 3D, cifras, secciones de qué hacemos, áreas, logros,
  aliados, proceso de postulación, noticias recientes y FAQ
- Página de noticias con filtro por categoría y detalle en Markdown
- Página de eventos con próximos / pasados
- Barra de neón como divider editorial
- Efectos: GSAP (SplitText, ScrambleText, ScrollTrigger, Contador), Magnet,
  SpotlightCard, hero 3D con react-three-fiber
- Modo ejemplo: funciona sin base de datos mostrando datos de muestra

### Fase 2A — Postulación ✅

- Formulario de postulación en tres pasos (datos → estudios → motivación)
- Antispam con Cloudflare Turnstile
- Correo de confirmación con Resend
- Validación contra postulaciones duplicadas (mismo correo + área + convocatoria)

### Fase 2B — Panel de administración ✅

- Login con Google (Auth.js / NextAuth v5 beta)
- Titular definido por variable de entorno (nunca queda bloqueado)
- Gestión de equipo con permisos granulares: `POSTULACIONES`, `CONTENIDO`, `TIENDA`
- CRUD de postulaciones con estados (RECIBIDA → EN_REVISIÓN → ENTREVISTA → ACEPTADA/DECLINADA)
- Historial de cambios por postulación con auditoría de quién y cuándo
- CRUD de convocatorias (activar/desactivar)
- CRUD de noticias y eventos (borrador/publicada)

### Fase 3 — Tienda ✅

- Campañas con fechas de venta y entrega
- Productos principales y extras con stock y precios
- Carrito con selección de producto principal + extras opcionales
- Pedido con código único, datos de entrega y método de pago
- Confirmación vía WhatsApp (link profundo con mensaje prellenado)
- Gestión de pedidos y estados de pago en el panel

### Pendiente

- [ ] Subida de imágenes a Cloudflare R2 (actualmente se usan URLs externas)
- [ ] Política de tratamiento de datos personales (enlace placeholder)
- [ ] Dominio de producción y subdominio de correo verificado en Resend
- [ ] Optimización de caché (actualmente `force-dynamic` en todas las páginas)
- [ ] Borrado suave de registros desde el panel (hoy se ocultan con estado Borrador)

## 4. Métricas de éxito

| Métrica | Objetivo |
|---------|----------|
| Postulaciones por convocatoria | ≥ 30 |
| Tiempo de carga (LCP) | < 2.5s |
| Accesibilidad (Lighthouse) | ≥ 90 |
| Pedidos completados por campaña | ≥ 20 |

## 5. Restricciones

- **Hosting gratuito o de bajo costo** (Vercel free tier, Neon free tier)
- **Sin cuentas de usuario públicas**: los visitantes no crean cuenta
- **Solo Google para admin login**: simplifica la gestión de acceso
- **Stack mantenible por estudiantes**: Next.js + TypeScript + Tailwind + Prisma
- **Alineado con la marca ComSoc/IEEE**: colores, tipografías y tono editorial
- **Accesible**: `prefers-reduced-motion`, skip links, semántica HTML, contraste WCAG AA
- **Idioma**: español (Perú)
