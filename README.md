# Web del capítulo estudiantil

Sitio del capítulo: landing, noticias, eventos, postulación y tienda.
Avance: base, landing, noticias y eventos (fase 1), **formulario de
postulación** (fase 2A) y **panel de administración con login de Google**
(fase 2B) y **tienda** (fase 3: campañas, productos, pedidos con WhatsApp).

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · PostgreSQL ·
Prisma 6 (sin motor binario, con el adaptador `pg`).

## 1. Ver el sitio ahora mismo (sin base de datos)

Necesitas **Node.js 20 o superior** (`node -v` para comprobarlo).

```bash
npm install
npm run dev
```

Abre <http://localhost:3000>. Sin base de datos, el sitio muestra **datos de
ejemplo** y lo avisa con una franja rosa al final de la página. Esto solo
funciona en desarrollo: en producción el sitio exige la base de datos y no
muestra datos de ejemplo por accidente.

Para ver el estado "convocatoria abierta" en ese modo, crea un archivo `.env`
con `SAMPLE_CONVOCATORIA_ABIERTA=1`.

## 2. Conectar la base de datos (Neon)

1. Crea una cuenta gratuita en [neon.com](https://neon.com) y un proyecto.
2. Copia dos cadenas de conexión desde el panel de Neon:
   - **Con** "Connection pooling" activado → `DATABASE_URL`.
   - **Sin** "Connection pooling" → `DIRECT_URL`.
3. Copia `.env.example` como `.env`, quita el `#` de esas dos líneas y pega tus
   cadenas.
4. Crea las tablas y carga los datos de ejemplo:

```bash
npx prisma migrate dev --name init   # crea la migración y las tablas
npm run db:seed                      # áreas y noticias de ejemplo
npm run dev
```

La carpeta `prisma/migrations` que se genera **debe guardarse en el
repositorio**: es lo que se aplica después en producción con
`npm run db:migrate`.

> Nota: el cliente de Prisma se genera solo al hacer `npm install`
> (script `postinstall`). Si cambias `prisma/schema.prisma`, ejecuta
> `npx prisma generate`.

## 2b. Probar el formulario de postulación

El formulario solo aparece si hay una convocatoria abierta. Mientras no exista
el panel de admin, crea una de prueba (30 días):

```bash
npm run db:seed -- --convocatoria-prueba
```

Luego abre <http://localhost:3000/postular>. Notas:

- **Antispam (Turnstile):** en desarrollo usa claves de prueba que siempre
  aprueban; no necesitas configurar nada. En producción hay que crear el widget
  en Cloudflare y definir `NEXT_PUBLIC_TURNSTILE_SITE_KEY` y
  `TURNSTILE_SECRET_KEY`; sin ellas el formulario no se muestra.
- **Correo (Resend):** sin `RESEND_API_KEY` la postulación se guarda igual pero
  no se envía el correo (queda un aviso en la terminal). Con el remitente de
  prueba de Resend solo llegan correos a la dirección de tu propia cuenta.
- Se rechaza una segunda postulación con el mismo correo, área y convocatoria.
- Las postulaciones se gestionan en el panel (sección siguiente).

## 2c. Panel de administración

Ruta: `/admin`. Entra con Google solo el titular (`TITULAR_EMAIL`) y las
personas que el titular dé de alta en **Equipo**, cada una con permisos:
postulaciones y convocatorias, o noticias y eventos (el permiso de tienda se
usará en la fase 3). Los permisos se leen de la base en cada visita: al quitar
el acceso a alguien, deja de entrar de inmediato.

**Credenciales de Google (una sola vez)**

1. Entra a <https://console.cloud.google.com> y crea un proyecto.
2. "APIs y servicios" → "Pantalla de consentimiento de OAuth": tipo
   **Externo**, nombre de la app y tu correo. Déjala en modo **Prueba** y, en
   "Usuarios de prueba", agrega el correo del titular y el de cada admin.
3. "Credenciales" → "Crear credenciales" → "ID de cliente de OAuth" →
   **Aplicación web**. En "URI de redireccionamiento autorizados" agrega
   `http://localhost:3000/api/auth/callback/google`.
4. Copia el ID de cliente y el secreto en el `.env` como `AUTH_GOOGLE_ID` y
   `AUTH_GOOGLE_SECRET`. Agrega también `AUTH_SECRET` (el `.env.example`
   explica cómo generarlo) y `TITULAR_EMAIL`.
5. Reinicia `npm run dev` y abre <http://localhost:3000/admin>.

Cuando publiques el sitio, agrega también
`https://TU-DOMINIO/api/auth/callback/google` como URI autorizado.

**Qué se puede hacer**

| Sección | Qué hace |
| --- | --- |
| Postulaciones | Filtrar, ver el detalle, cambiar el estado (con fecha de entrevista, nota, historial y aviso por correo) y guardar notas internas |
| Convocatorias | Crear convocatorias por ciclo y activarlas o desactivarlas |
| Noticias / Eventos | Crear y editar, con borrador o publicado |
| Equipo (solo titular) | Dar o quitar acceso y elegir permisos |

Límites actuales: las imágenes de noticias y eventos se indican con una
dirección `https://` (la subida de archivos a Cloudflare R2 queda pendiente);
no hay botón para borrar (una noticia o evento se oculta pasándolo a
Borrador); las áreas se editan con el seed o en `db:studio`.

## 2d. Tienda

Ruta pública: `/tienda`. Muestra la campaña que esté **activa y dentro de sus
fechas de venta**. La persona elige productos (primero uno principal, luego
extras opcionales), deja sus datos y elige cómo pagar. El pedido se guarda en
la base con los precios y el stock leídos de la base (nunca del navegador), y
la pantalla final trae un mensaje listo para enviar por WhatsApp con el código
del pedido. El comprobante de pago y la foto de referencia se envían por ese
chat: no se suben al sitio.

Para probar:

```bash
npm run db:seed -- --tienda-prueba
```

Crea una campaña de prueba en venta con tres productos. Luego define en `.env`
`WHATSAPP_NUMERO` (solo dígitos con código de país) y abre `/tienda`.

En el panel (permiso **Tienda**):

| Sección | Qué hace |
| --- | --- |
| Campañas | Fechas de venta, fecha y zona de entrega, activar o desactivar |
| Productos | Precio, tipo, stock (vacío = sin límite), si pide foto, orden, visible u oculto |
| Pedidos | Filtrar, ver el detalle, abrir el chat de WhatsApp del cliente, cambiar estado de pedido y de pago |

Reglas: al cancelar un pedido el stock se devuelve y el pedido no se puede
reactivar. Los datos de pago (números de Yape, etc.) no están en el sitio: los
envía el equipo por WhatsApp al confirmar. Hay un marcador pendiente en el
texto de consentimiento (política de datos).

## 2e. Contenido de ComSoc e imágenes

- **Textos fijos** (nombre, correo, redes): `src/lib/site.ts`. Portada,
  cifras, qué hacemos, logros, aliados y preguntas frecuentes:
  `src/content/home.ts`. Lo que está entre corchetes es un marcador pendiente
  (áreas, preguntas frecuentes).
- **Eventos**: viven en la base. `npm run db:seed` carga los 9 eventos de 2026
  del documento de contenido (no pisa los existentes). Cada evento tiene tipo,
  modalidad, público, fecha en texto (ej. "Mayo") e imagen. Los eventos que ya
  pasaron muestran "Evento terminado".
- **Imágenes fijas** (afiches de eventos, logos de aliados): van en la carpeta
  `public/`, y se usan con una ruta como `/eventos/teleweek.webp`. Las de
  `public/eventos/` son **provisionales** (salen de capturas del sitio
  anterior, de baja resolución): reemplázalas con las originales usando el
  mismo nombre de archivo, o cambia la ruta del evento en el panel.
- **Logos de aliados**: pon los archivos en `public/aliados/` y agrega
  `logo: "/aliados/archivo.svg"` al aliado en `src/content/home.ts`.
- **Áreas**: las tres del seed son marcadores. Edita su nombre y descripción
  con `npm run db:studio` (tabla `Area`); no las borres si ya tienen
  postulaciones.

Al actualizar desde una versión anterior hay que migrar la base (se agregaron
campos y tipos de evento):

```bash
npx prisma migrate dev --name evento_modalidad_audiencia
npm run db:seed
```

## 3. Qué editar primero

| Qué | Dónde |
| --- | --- |
| Nombre, correo, dirección y redes | `src/lib/site.ts` (lo que está entre corchetes es un marcador) |
| Textos de la página de inicio y preguntas frecuentes | `src/content/home.ts` |
| Colores y tipografías | `src/app/globals.css` (bloque `@theme`) |
| Áreas y noticias de ejemplo | `src/lib/sample-data.ts` (también alimenta `npm run db:seed`) |
| Tablas y campos | `prisma/schema.prisma` |

Todo el contenido que lleva la palabra "Ejemplo" o corchetes es de muestra y
debe reemplazarse o borrarse antes de publicar.

## 4. Estructura

```
src/app/            páginas: inicio, noticias, eventos, postular, tienda
src/components/     encabezado, pie, menú móvil, ilustración de semitono
src/lib/data.ts     lectura de datos (base de datos o datos de ejemplo)
src/lib/prisma.ts   cliente de Prisma
src/content/        textos de la página de inicio
prisma/             esquema y seed
```

## 5. Decisiones técnicas que conviene conocer

- **Cache Components está desactivado** (`next.config.ts`). Las páginas que
  leen la base usan `export const dynamic = "force-dynamic"`: se consultan en
  cada visita. Es lo más simple; se puede optimizar más adelante.
- **Prisma 6 con `engineType = "client"`**: no descarga motores binarios y usa
  el adaptador `@prisma/adapter-pg`. Prisma 7 cambia la configuración, así que
  el proyecto fija la versión 6.
- **Fuentes** (Archivo y Atkinson Hyperlegible Next) vienen por npm
  (`@fontsource-variable/*`), sin depender de Google Fonts.

## 6. Qué falta (próximas fases)

- Fase 2: convocatorias, formulario de postulación en tres pasos con
  Cloudflare Turnstile, login con Google y panel de admin.
- Fase 3: tienda con campañas, productos, carrito, pedidos y confirmación por
  WhatsApp.
- Antes de publicar: dominio, política de tratamiento de datos personales,
  subdominio de correo verificado en Resend y plan de hosting de producción.

## Diseño (tema oscuro ComSoc)

- Colores y fuentes: `src/app/globals.css` (azul IEEE #00629B, cian #00A3E0, marino #002855, naranja #FFA400; Barlow como sustituta libre de Formata; Libre Caslon en citas).
- Efectos: `src/components/efectos/` (GSAP + ScrollTrigger + SplitText + ScrambleText, react-three-fiber para el hero 3D). Respetan `prefers-reduced-motion`.
- `SpotlightCard` y `Magnet` se inspiran en componentes de React Bits (MIT + Commons Clause, uso permitido dentro de un sitio web; conservar este aviso).
