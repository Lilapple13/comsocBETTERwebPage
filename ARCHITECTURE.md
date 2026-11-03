# Architecture — IEEE ComSoc PUCP

> Cómo se conectan el frontend, backend, base de datos y servicios.

---

## Diagrama general

```mermaid
graph TB
    subgraph Browser["Navegador"]
        RSC["Server Components"]
        CC["Client Components<br/>(GSAP, R3F, Forms)"]
    end

    subgraph NextJS["Next.js 16 (App Router)"]
        Pages["Pages / Layouts"]
        SA["Server Actions"]
        API["API Routes<br/>(auth only)"]
        MW["Auth Middleware"]
    end

    subgraph Data["Capa de datos"]
        Lib["src/lib/data.ts<br/>src/lib/admin-data.ts<br/>src/lib/tienda.ts"]
        Prisma["Prisma Client 6<br/>(adapter-pg)"]
        Sample["sample-data.ts<br/>(modo ejemplo)"]
    end

    subgraph External["Servicios externos"]
        Neon["PostgreSQL (Neon)"]
        Google["Google OAuth"]
        CF["Cloudflare Turnstile"]
        Resend["Resend (email)"]
        WA["WhatsApp Deep Link"]
    end

    Browser --> NextJS
    Pages --> Lib
    SA --> Lib
    SA --> CF
    SA --> Resend
    Lib --> Prisma
    Lib -.->|sin DB| Sample
    Prisma --> Neon
    API --> Google
    MW --> Google
    SA --> WA
```

---

## Stack tecnológico

| Capa | Tecnología | Versión |
|------|-----------|---------|
| Framework | Next.js (App Router, Turbopack) | 16.4 |
| UI | React (Server + Client Components) | 19.3 |
| Lenguaje | TypeScript (strict) | 5 |
| Estilos | Tailwind CSS + CSS custom properties | 4 |
| ORM | Prisma (engineType: client, adapter-pg) | 6 |
| Base de datos | PostgreSQL | Neon (serverless) |
| Autenticación | Auth.js (next-auth v5 beta, JWT) | 5.0.0-beta.32 |
| Animaciones | GSAP + ScrollTrigger + SplitText + ScrambleText | 3.15 |
| 3D | react-three-fiber + Three.js | 9 / 0.186 |
| Antispam | Cloudflare Turnstile | — |
| Email | Resend | — |
| Bundler | Turbopack (dev) | — |

---

## Estructura de carpetas

```
capitulo-web/
├── prisma/
│   ├── schema.prisma          # Modelos y enums
│   ├── migrations/            # Migraciones SQL
│   └── seed.ts                # Datos iniciales
├── public/
│   └── eventos/               # Imágenes estáticas de eventos
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Root layout (fuentes, header, footer)
│   │   ├── globals.css        # Design system completo (@theme)
│   │   ├── page.tsx           # Landing (home)
│   │   ├── not-found.tsx      # 404
│   │   ├── noticias/
│   │   │   ├── page.tsx       # Lista con filtros
│   │   │   └── [slug]/page.tsx # Detalle (Markdown)
│   │   ├── eventos/page.tsx   # Próximos y pasados
│   │   ├── postular/
│   │   │   ├── page.tsx       # Info + formulario
│   │   │   └── actions.ts     # Server action de postulación
│   │   ├── tienda/
│   │   │   ├── page.tsx       # Catálogo + carrito
│   │   │   └── actions.ts     # Server action de pedido
│   │   ├── admin/
│   │   │   ├── ingresar/      # Login con Google
│   │   │   └── (panel)/       # Route group con layout admin
│   │   │       ├── layout.tsx # Nav lateral + auth check
│   │   │       ├── page.tsx   # Dashboard
│   │   │       ├── postulaciones/
│   │   │       ├── convocatorias/
│   │   │       ├── noticias/
│   │   │       ├── eventos/
│   │   │       ├── equipo/
│   │   │       ├── campanas/
│   │   │       ├── productos/
│   │   │       └── pedidos/
│   │   └── api/auth/[...nextauth]/ # Auth.js handler
│   ├── components/
│   │   ├── Header.tsx          # Navbar sticky con frosted glass
│   │   ├── Footer.tsx          # Pie con links y redes
│   │   ├── Logo.tsx            # Marca con glow
│   │   ├── MobileNav.tsx       # Menú responsive
│   │   ├── Marca.tsx           # Eyebrow bracket label
│   │   ├── PageHeader.tsx      # Header de páginas internas
│   │   ├── NoticiaFila.tsx     # Fila de noticia
│   │   ├── EstadoConvocatoria.tsx
│   │   ├── FormularioPostulacion.tsx
│   │   ├── TiendaCliente.tsx   # Carrito interactivo
│   │   ├── Semitono.tsx        # Ilustración SVG halftone
│   │   ├── Turnstile.tsx       # Widget antispam
│   │   ├── efectos/
│   │   │   ├── HeroEscena.tsx  # Wrapper lazy-load + IntersectionObserver
│   │   │   ├── HeroManos.tsx   # Escena 3D (R3F)
│   │   │   ├── HeroRed.tsx     # Esfera de nodos (R3F)
│   │   │   ├── TituloHero.tsx  # SplitText word animation
│   │   │   ├── TextoCifrado.tsx # ScrambleText
│   │   │   ├── Contador.tsx    # Counter scroll-triggered
│   │   │   ├── Reveal.tsx      # Scroll reveal
│   │   │   ├── Magnet.tsx      # Cursor attraction
│   │   │   ├── SpotlightCard.tsx # Cursor glow card
│   │   │   └── preferencias.ts # Media query hooks
│   │   └── admin/
│   │       └── AdminNav.tsx    # Navegación del panel
│   ├── content/
│   │   └── home.ts            # Textos estáticos (hero, stats, FAQ...)
│   ├── lib/
│   │   ├── data.ts            # Lectura de datos (DB o ejemplo)
│   │   ├── sample-data.ts     # Datos de ejemplo (sin DB)
│   │   ├── prisma.ts          # Singleton del cliente Prisma
│   │   ├── admin.ts           # Lógica de permisos
│   │   ├── admin-data.ts      # Queries del panel
│   │   ├── tienda.ts          # Lógica de campañas y pedidos
│   │   ├── postulacion.ts     # Crear postulación + validar
│   │   ├── correos.ts         # Plantillas de email
│   │   ├── email.ts           # Envío con Resend
│   │   ├── turnstile.ts       # Verificación Turnstile
│   │   ├── format.ts          # Fechas, horas, moneda
│   │   ├── lima.ts            # Zona horaria Lima
│   │   ├── site.ts            # Config del sitio (nombre, redes...)
│   │   ├── types.ts           # Tipos y enums compartidos
│   │   ├── slug.ts            # Generador de slugs
│   │   ├── pedido.ts          # Código de pedido
│   │   └── volver.ts          # Navegación admin
│   └── auth.ts                # Config de Auth.js
├── .env.example
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## Modelos de datos

```mermaid
erDiagram
    Admin {
        string id PK
        string correo UK
        string nombre
        PermisoAdmin[] permisos
        boolean activo
    }

    Convocatoria {
        string id PK
        string slug UK
        string nombre
        datetime abreEn
        datetime cierraEn
        boolean activa
    }

    Area {
        string id PK
        string slug UK
        string nombre
        int orden
        boolean activa
    }

    Postulacion {
        string id PK
        string nombres
        string correo
        string universidad
        string carrera
        string motivacion
        EstadoPostulacion estado
        datetime entrevistaEn
    }

    PostulacionHistorial {
        string id PK
        EstadoPostulacion estadoAnterior
        EstadoPostulacion estadoNuevo
        string adminCorreo
        string nota
    }

    Noticia {
        string id PK
        string slug UK
        string titulo
        string contenidoMd
        CategoriaNoticia categoria
        EstadoPublicacion estado
    }

    Evento {
        string id PK
        string slug UK
        string titulo
        TipoEvento tipo
        ModalidadEvento modalidad
        datetime inicio
        EstadoPublicacion estado
    }

    Campana {
        string id PK
        string slug UK
        string nombre
        datetime ventaDesde
        datetime ventaHasta
        boolean activa
    }

    Producto {
        string id PK
        string nombre
        TipoProducto tipo
        decimal precio
        int stock
    }

    Pedido {
        string id PK
        string codigo UK
        string nombreCliente
        string telefono
        MetodoPago metodoPago
        EstadoPedido estado
        EstadoPago estadoPago
        decimal total
    }

    PedidoItem {
        string id PK
        string nombreProducto
        decimal precioUnitario
        int cantidad
    }

    Convocatoria ||--o{ Postulacion : tiene
    Area ||--o{ Postulacion : tiene
    Postulacion ||--o{ PostulacionHistorial : historial
    Campana ||--o{ Producto : tiene
    Campana ||--o{ Pedido : tiene
    Pedido ||--o{ PedidoItem : items
    Producto ||--o{ PedidoItem : referencia
```

---

## Flujos clave

### Postulación

```mermaid
sequenceDiagram
    participant E as Estudiante
    participant P as /postular
    participant SA as Server Action
    participant T as Turnstile
    participant DB as PostgreSQL
    participant R as Resend

    E->>P: Llena formulario (3 pasos)
    P->>T: Verificar token antispam
    T-->>SA: Token válido
    SA->>DB: Buscar duplicado (correo + área + convocatoria)
    alt Ya existe
        SA-->>P: Error "ya postulaste"
    else Nuevo
        SA->>DB: INSERT Postulacion
        SA->>R: Enviar confirmación
        SA-->>P: Éxito
    end
```

### Pedido (tienda)

```mermaid
sequenceDiagram
    participant C as Cliente
    participant T as /tienda
    participant SA as Server Action
    participant DB as PostgreSQL
    participant WA as WhatsApp

    C->>T: Elige productos + datos
    T->>SA: Crear pedido
    SA->>DB: Verificar stock
    SA->>DB: Descontar stock + INSERT Pedido + Items
    SA-->>T: Código de pedido
    T->>WA: Deep link con mensaje prellenado
```

### Autenticación admin

```mermaid
sequenceDiagram
    participant A as Admin
    participant Login as /admin/ingresar
    participant Auth as Auth.js
    participant G as Google OAuth
    participant DB as PostgreSQL

    A->>Login: Click "Ingresar con Google"
    Login->>Auth: signIn("google")
    Auth->>G: Redirect OAuth
    G-->>Auth: Token + profile
    Auth->>DB: buscarAdmin(email)
    alt Es titular o admin activo
        Auth-->>A: JWT session
    else No autorizado
        Auth-->>Login: Error
    end
```

---

## Decisiones técnicas

| Decisión | Razón |
|----------|-------|
| `force-dynamic` en todas las páginas públicas | Lo más simple; evita bugs de caché con datos que cambian. Se puede optimizar después con ISR. |
| Prisma 6 con `engineType = "client"` | No descarga motores binarios, funciona en edge. Prisma 7 tiene breaking changes. |
| JWT sin tabla de sesiones | Menos complejidad; los permisos se leen de la tabla `Admin` en cada request. |
| Fuentes por npm (`@fontsource`) | Sin dependencia de Google Fonts CDN. |
| Turnstile en modo prueba (dev) | Claves de test de Cloudflare que siempre aprueban; no necesita config en desarrollo. |
| Stock calculado en el server | Nunca confiar en el precio/stock del navegador; se lee de la DB al crear el pedido. |
| WhatsApp deep link (no API) | No requiere WhatsApp Business API ni costos; el cliente copia y envía. |
| Hero 3D lazy-loaded | `dynamic(() => import(...), { ssr: false })` + IntersectionObserver para pausar cuando no visible. |

---

## Variables de entorno

| Variable | Requerida | Descripción |
|----------|-----------|-------------|
| `DATABASE_URL` | Prod | Conexión pooled (Neon) |
| `DIRECT_URL` | Migraciones | Conexión directa (Neon) |
| `AUTH_SECRET` | Panel | Firma de JWT |
| `AUTH_GOOGLE_ID` | Panel | OAuth client ID |
| `AUTH_GOOGLE_SECRET` | Panel | OAuth client secret |
| `TITULAR_EMAIL` | Panel | Email del titular (siempre tiene acceso) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Prod | Clave pública Turnstile |
| `TURNSTILE_SECRET_KEY` | Prod | Clave secreta Turnstile |
| `RESEND_API_KEY` | Opcional | Envío de correos |
| `RESEND_FROM` | Opcional | Remitente |
| `WHATSAPP_NUMERO` | Tienda | Número del capítulo (con código país) |
| `SAMPLE_CONVOCATORIA_ABIERTA` | Dev | Muestra convocatoria de ejemplo |

---

## Despliegue

```mermaid
graph LR
    Git["Git Push"] --> Vercel["Vercel<br/>(Next.js 16)"]
    Vercel --> Neon["Neon PostgreSQL"]
    Vercel --> CF["Cloudflare Turnstile"]
    Vercel --> RS["Resend"]
    Vercel --> GO["Google OAuth"]
```

1. Conectar el repo a Vercel
2. Configurar todas las variables de entorno en el dashboard de Vercel
3. Agregar `https://DOMINIO/api/auth/callback/google` como URI autorizado en Google Cloud Console
4. Ejecutar `npx prisma migrate deploy` en el primer deploy
5. Verificar dominio en Resend para correos desde dominio propio
