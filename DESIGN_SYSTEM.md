# Design System — IEEE ComSoc PUCP

> Terminal cifrada × periódico editorial.
> Lienzo casi negro con matiz azul, un único acento cromático (cian ComSoc),
> serif ligera para display, sans industrial para UI, monospace para pruebas de
> protocolo. Superficies apiladas por color de borde, no por sombra.

---

## Principios

1. **Un solo color cromático.** Todo el sistema es monocromático salvo el cian
   ComSoc `#00a3e0`. Solo aparece en: CTA relleno, bordes glow, pastillas de
   estado y **una** palabra en cursiva por titular.
2. **Profundidad sin sombras.** Las superficies se apilan con escalones de
   color de borde (`linea → linea-fuerte → linea-hover`), no con `box-shadow`.
   El único glow es el del botón CTA.
3. **Serif ligera para autoridad.** Los titulares usan Caslon (peso regular,
   no bold) con tracking negativo. Es anti-convención para un sitio tech: la
   ligereza transmite autoridad a través de la contención.
4. **Etiquetas como sellos clasificados.** Los marcadores de sección usan
   corchetes `[ TEXTO ]`, mayúsculas y tracking extendido (0.22em).
5. **Esquinas casi rectas.** Máximo 4px de radio en todo el sistema. Solo las
   pastillas de estado usan `9999px`.

---

## Colores

### Superficies (de más oscuro a más claro)

| Token | Hex | Uso |
|-------|-----|-----|
| `--color-vacio` | `#000000` | Vacío absoluto: navbar, footer |
| `--color-papel` | `#050b12` | Lienzo principal de la página |
| `--color-hielo` | `#0a131c` | Primera elevación (tarjetas, filas hover) |
| `--color-panel` | `#101c28` | Paneles, código, tarjeta hover |
| `--color-elevado` | `#162536` | Popovers, hover profundo |

### Bordes

| Token | Hex | Uso |
|-------|-----|-----|
| `--color-linea` | `#1b2a3a` | Borde por defecto |
| `--color-linea-fuerte` | `#2c4259` | Borde visible, divisores de tabla |
| `--color-linea-hover` | `#3a5570` | Borde al pasar el cursor |

### Texto (de más tenue a más brillante)

| Token | Hex | Uso |
|-------|-----|-----|
| `--color-ceniza` | `#5c7a94` | Bajo énfasis, placeholders |
| `--color-humo` | `#7d99b0` | Metadata, captions, fechas |
| `--color-perla` | `#a8bcc9` | Texto terciario |
| `--color-hueso` | `#d0dde6` | Body de alto énfasis |
| `--color-tinta` | `#e6edf3` | Body principal |
| `--color-tiza` | `#ffffff` | Display, headings, iconos |

### Acento cromático (paleta ComSoc)

| Token | Hex | Uso |
|-------|-----|-----|
| `--color-acento` | `#00a3e0` | CTA, glow, accent words, status pills |
| `--color-ultramar` | `#00a3e0` | Alias de acento (Process Cyan) |
| `--color-azul` | `#00629b` | IEEE Primary Blue — trazos SVG |
| `--color-marino` | `#002855` | Navy — decorativo profundo |
| `--color-turquesa` | `#009cb0` | Teal — acentos secundarios |
| `--color-senal` | `#ffa400` | Advertencia, focus, error |

---

## Tipografía

### Familias

| Token | Fuente | Rol |
|-------|--------|-----|
| `--font-serif` | Libre Caslon Text | Display: titulares, hero, secciones, palabra acento. Sustituta libre de Adobe Caslon Pro (marca ComSoc). |
| `--font-sans` | Barlow | UI: body, botones, nav, etiquetas, formularios. Sustituta libre de Formata (marca ComSoc). |
| `--font-mono` | JetBrains Mono Variable | Terminal: código, comandos, hashes. |

### Escala tipográfica

| Clase | Familia | Tamaño | Line-height | Letter-spacing |
|-------|---------|--------|-------------|----------------|
| `.titular` | serif | clamp(2.75rem–7.5rem) | 0.94 | -0.035em |
| `.titulo` | serif | clamp(2rem–3.75rem) | 1.05 | -0.025em |
| `.serif` | serif | hereda | — | -0.02em |
| `.etiqueta` | sans | 0.6875rem (11px) | — | 0.22em, uppercase |
| `.nombre` | sans | hereda | 1.15 | — |
| body | sans | 1.0625rem (17px) | 1.55 | — |
| `.panel-codigo` | mono | 0.8125rem (13px) | 1.55 | — |

### Reglas

- **Serif solo arriba de 24px.** Nunca en botones, nav ni labels.
- **Weight 400** para la serif (Libre Caslon no tiene 300). Nunca bold en display.
- **Tracking negativo** en titulares: escala de -0.02em a -0.035em.
- **Tracking extendido** en etiquetas: 0.22em con mayúsculas.
- **`font-feature-settings: "liga" on, "dlig" on`** en titulares.

---

## Espaciado

| Contexto | Valor |
|----------|-------|
| Secciones principales | `py-24 md:py-32` (96px–128px) |
| Interior de tarjetas | `p-8 md:p-10` (32px–40px) |
| Entre elementos dentro de tarjeta | 16–20px |
| Max-width de página | 1280px |
| Contenedor padding lateral | 20px mobile, 32px desktop |

---

## Componentes

### Botón CTA primario (`.boton-primario`)

```
background: var(--color-acento)
color: #000
font: sans 14px weight 600, uppercase, 0.06em tracking
padding: 10px 24px
radius: 4px
shadow: 0 0 12px 0 rgb(0 163 224 / 0.45)
hover → background: #fff, shadow: 0 0 20px 0 rgb(0 163 224 / 0.6)
active → scale(0.97)
```

### Botón borde (`.boton-borde`)

```
background: transparent
border: 1px solid var(--color-acento)
color: var(--color-acento)
shadow: 0 0 8px 0 rgb(0 163 224 / 0.2)
hover → filled cian, color #000
```

### Tarjeta (`.tarjeta`)

```
background: var(--color-hielo)
border: 1px solid var(--color-linea)
radius: 0px
NO drop-shadow
hover → border-color: linea-fuerte, background: panel
```

### Etiqueta clasificada (`.etiqueta`)

```
font: sans 11px weight 500, uppercase, 0.22em tracking
color: var(--color-humo)
::before → "[ "
::after → " ]"
```

### Barra de neón (`.barra-neon`)

```
height: 6px
background: var(--color-acento)
shadow: 0 0 14px rgb(0 163 224 / 0.45), 0 0 40px rgb(0 163 224 / 0.15)
Uso: UNA sola por página, entre secciones principales.
```

### Panel de código (`.panel-codigo`)

```
background: var(--color-panel)
border: 1px solid var(--color-linea-fuerte)
radius: 4px
font: mono 13px, line-height 1.55
.tk → color: var(--color-acento) (tokens cian)
```

### Pastilla de estado (`.estado`)

```
border: 1px solid var(--color-acento)
radius: 9999px
font: sans 11px weight 500, uppercase, 0.06em
color: var(--color-acento)
```

### Marca de sección (`<Marca>`)

```
Layout: flex justify-between
Izquierda: .etiqueta con nombre de sección
Derecha: .etiqueta con "B 01", "B 02"...
```

### Palabra acento (`.acento`)

```
font-style: italic
color: var(--color-acento)
Uso: UNA por titular, siempre en serif, misma size que el padre.
```

---

## Do's and Don'ts

### ✅ Do

- Usar `#00a3e0` solo para CTA, glow, pills y una palabra acento por titular
- Separar superficies con escalones de borde, no con sombras
- Usar serif solo para titulares ≥ 24px
- Usar etiquetas entre corchetes `[ ]` como sellos de documento
- Usar la barra de neón una sola vez por página
- Usar `humo` para metadata, `hueso/80` para body, `tiza` para headings
- Respetar `prefers-reduced-motion` en toda animación

### ❌ Don't

- No agregar colores cromáticos fuera de la paleta cian/azul/navy
- No aplicar drop-shadows a tarjetas ni paneles
- No usar serif en botones, nav ni labels (< 24px)
- No redondear esquinas más de 4px (salvo pills con 9999px)
- No usar cian para body text ni párrafos largos
- No centrar párrafos largos — alinear a la izquierda
- No repetir la barra de neón en la misma página

---

## Superficies (resumen)

| Nivel | Token | Hex | Propósito |
|-------|-------|-----|-----------|
| 0 | `papel` | `#050b12` | Lienzo de la página |
| 1 | `hielo` | `#0a131c` | Tarjetas, filas |
| 2 | `panel` | `#101c28` | Paneles activos, código |
| 3 | `elevado` | `#162536` | Hover profundo |
| void | `vacio` | `#000000` | Navbar, footer |

---

## Marca ComSoc

Alineado con las [ComSoc Brand Identity Guidelines](https://www.comsoc.org/about/brand-experience/guidelines/comsoc-brand-identity-guidelines):

- **Process Cyan `#00a3e0`** → acento primario
- **IEEE Primary Blue `#00629b`** → trazos SVG, profundidad
- **Navy `#002855`** → decorativo
- **Libre Caslon Text** → sustituta libre de Adobe Caslon Pro
- **Barlow** → sustituta libre de Formata
