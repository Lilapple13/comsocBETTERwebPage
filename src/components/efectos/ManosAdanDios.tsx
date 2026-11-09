"use client";

// ManosAdanDios.tsx — Creación de Adán · malla low-poly
// Colores del Design System IEEE ComSoc PUCP:
//   Líneas  : #00629b  (IEEE Primary Blue)
//   Nodos   : #00a3e0  (Process Cyan / acento)
//   Glow    : #00d4ff  (cyan claro)
//   Fondo   : transparente (el lienzo es #050b12 "papel")
//
// Geometría: coordenadas absolutas en viewBox "0 0 1200 460".
// Mano de Dios  → izquierda, horizontal, índice al centro.
// Mano de Adán  → derecha, antebrazo desde abajo, índice alzado.
// Yemas a: Dios (570,195) · Adán (630,195) → separación = 60px.

type P = readonly [number, number];

// ─── MANO DE DIOS ─────────────────────────────────────────────────────────────
//
//  Antebrazo horizontal entra desde la izquierda (x≈0).
//  Muñeca · palma a x≈220–380.
//  Índice extendido termina en x≈570, y=195.
//  Dedo medio, anular, meñique curvados sobre la palma (humps).
//  Pulgar hacia abajo-izquierda.
//
// Vértices (px):

const GV: P[] = [
  // ── ANTEBRAZO ──────────────────────────────
  [   0, 180],  //  0  FA top-izq
  [   0, 254],  //  1  FA bot-izq
  [ 100, 174],  //  2  FA top-mid
  [ 100, 258],  //  3  FA bot-mid
  [ 200, 168],  //  4  muñeca top
  [ 200, 264],  //  5  muñeca bot
  // ── PALMA ──────────────────────────────────
  [ 268, 164],  //  6  palma top-izq   (base índice)
  [ 350, 170],  //  7  palma top-der   (base dedos curvados)
  [ 374, 220],  //  8  palma der-mid
  [ 358, 290],  //  9  palma bot-der
  [ 212, 298],  // 10  palma bot-izq
  [ 295, 228],  // 11  CENTRO palma
  // ── ÍNDICE EXTENDIDO ───────────────────────
  [ 265, 134],  // 12  índice base top
  [ 265, 164],  // 13  índice base bot  (≈ V6)
  [ 346, 122],  // 14  índice P1 top
  [ 346, 152],  // 15  índice P1 bot
  [ 428, 112],  // 16  índice P2 top
  [ 428, 140],  // 17  índice P2 bot
  [ 500, 104],  // 18  índice P3 top
  [ 500, 130],  // 19  índice P3 bot
  [ 570, 117],  // 20  YEMA DIOS  ← índices casi se tocan aquí
  // ── DEDO MEDIO (hump) ──────────────────────
  [ 285, 128],  // 21  medio-izq
  [ 304,  96],  // 22  medio pico-izq
  [ 322,  90],  // 23  medio pico-der
  [ 342, 100],  // 24  medio-der (≈ zona V14)
  // ── DEDO ANULAR (hump menor) ───────────────
  [ 322, 118],  // 25  anular-izq
  [ 338, 108],  // 26  anular pico
  [ 352, 116],  // 27  anular-der
  // ── PULGAR ─────────────────────────────────
  [ 202, 258],  // 28  pulgar base
  [ 218, 316],  // 29  pulgar nudillo
  [ 232, 350],  // 30  pulgar punta
  [ 250, 338],  // 31  pulgar punta-der
  [ 244, 300],  // 32  pulgar interior
];

const GT: readonly [number, number, number][] = [
  // Antebrazo
  [0,2,3], [0,1,3], [2,4,5], [2,3,5],
  // Muñeca→palma
  [4,6,11], [4,5,11], [5,10,11],
  // Palma
  [6,7,11], [7,8,11], [8,9,11], [9,10,11],
  // Índice
  [12,13,14], [13,14,15],
  [14,15,16], [15,16,17],
  [16,17,18], [17,18,19],
  [18,19,20],
  // Base índice ↔ palma
  [6,12,13],
  // Dedo medio
  [6,21,12], [21,22,23], [21,12,22], [23,24,14],
  // Dedo anular
  [24,25,26], [26,27,7],
  // Pulgar
  [28,29,32], [29,30,31], [29,31,32],
  [5,28,10],
];

// ─── MANO DE ADÁN ─────────────────────────────────────────────────────────────
//
//  Antebrazo entra desde abajo-derecha (x≈1200, y≈430).
//  Sube hacia x≈850–700.
//  Índice extendido termina en x≈630, y=195.
//  Refleja la anatomía de Dios, inclinada ~15°.
//
// Vértices (px):

const AV: P[] = [
  // ── ANTEBRAZO ──────────────────────────────
  [1200, 348],  //  0  FA bot-der
  [1200, 416],  //  1  FA bot-der2
  [1104, 310],  //  2  FA mid-top
  [1102, 380],  //  3  FA mid-bot
  [1004, 274],  //  4  muñeca top
  [1000, 346],  //  5  muñeca bot
  // ── PALMA ──────────────────────────────────
  [ 940, 256],  //  6  palma top-der   (base índice)
  [ 858, 262],  //  7  palma top-izq   (base dedos curvados)
  [ 834, 312],  //  8  palma izq-mid
  [ 850, 380],  //  9  palma bot-izq
  [ 996, 388],  // 10  palma bot-der
  [ 912, 320],  // 11  CENTRO palma
  // ── ÍNDICE EXTENDIDO ───────────────────────
  [ 940, 222],  // 12  índice base top
  [ 940, 256],  // 13  índice base bot  (≈ V6)
  [ 858, 206],  // 14  índice P1 top
  [ 860, 238],  // 15  índice P1 bot
  [ 778, 196],  // 16  índice P2 top
  [ 780, 226],  // 17  índice P2 bot
  [ 706, 188],  // 18  índice P3 top
  [ 708, 216],  // 19  índice P3 bot
  [ 630, 195],  // 20  YEMA ADÁN  ← índices casi se tocan aquí
  // ── DEDO MEDIO (hump) ──────────────────────
  [ 920, 216],  // 21  medio-der
  [ 902,  182], // 22  medio pico-der
  [ 882,  176], // 23  medio pico-izq
  [ 862,  188], // 24  medio-izq (≈ zona V14)
  // ── DEDO ANULAR (hump menor) ───────────────
  [ 882,  210], // 25  anular-der
  [ 866,  200], // 26  anular pico
  [ 850,  206], // 27  anular-izq
  // ── PULGAR ─────────────────────────────────
  [1000, 338],  // 28  pulgar base
  [ 980, 396],  // 29  pulgar nudillo
  [ 964, 430],  // 30  pulgar punta
  [ 946, 416],  // 31  pulgar punta-izq
  [ 954, 380],  // 32  pulgar interior
];

const AT: readonly [number, number, number][] = [
  // Antebrazo
  [0,2,3], [0,1,3], [2,4,5], [2,3,5],
  // Muñeca→palma
  [4,6,11], [4,5,11], [5,10,11],
  // Palma
  [6,7,11], [7,8,11], [8,9,11], [9,10,11],
  // Índice
  [12,13,14], [13,14,15],
  [14,15,16], [15,16,17],
  [16,17,18], [17,18,19],
  [18,19,20],
  // Base índice ↔ palma
  [6,12,13],
  // Dedo medio
  [6,21,12], [21,22,23], [21,12,22], [23,24,14],
  // Dedo anular
  [24,25,26], [26,27,7],
  // Pulgar
  [28,29,32], [29,30,31], [29,31,32],
  [5,28,10],
];

// ─── Colores del Design System ────────────────────────────────────────────────
const COL_LINEA  = "#00629b";   // IEEE Primary Blue — trazos SVG
const COL_NODO   = "#00a3e0";   // Process Cyan acento — nodos
const COL_GLOW   = "#00d4ff";   // Cyan claro — yema y chispa
const COL_BLANCO = "#ffffff";   // Núcleo de la chispa

// ─── Helper: renderiza una mano ───────────────────────────────────────────────
function Mano({
  verts,
  tris,
  yemaIdx,
  lado,
}: {
  verts: readonly P[];
  tris: readonly [number, number, number][];
  yemaIdx: number;
  lado: "dios" | "adan";
}) {
  const yema = verts[yemaIdx];

  return (
    <g>
      {/* Triángulos — wireframe low-poly */}
      {tris.map(([a, b, c], i) => (
        <polygon
          key={`${lado}t${i}`}
          points={`${verts[a][0]},${verts[a][1]} ${verts[b][0]},${verts[b][1]} ${verts[c][0]},${verts[c][1]}`}
          fill="none"
          stroke={COL_LINEA}
          strokeWidth="1.1"
          strokeOpacity="0.65"
        />
      ))}

      {/* Nodos en cada vértice */}
      {verts.map(([x, y], i) => {
        const isYema = i === yemaIdx;
        return (
          <circle
            key={`${lado}v${i}`}
            cx={x}
            cy={y}
            r={isYema ? 5 : 2.8}
            fill={isYema ? COL_BLANCO : COL_NODO}
            fillOpacity={isYema ? 0.95 : 0.80}
          />
        );
      })}

      {/* Nodo extra brillante en la yema */}
      <circle
        cx={yema[0]}
        cy={yema[1]}
        r={9}
        fill={COL_GLOW}
        fillOpacity={0.18}
      />
    </g>
  );
}

// ─── Componente principal ─────────────────────────────────────────────────────
export default function ManosAdanDios({
  className = "",
}: {
  className?: string;
}) {
  const yD = GV[20];  // yema Dios  = [570, 117]
  const yA = AV[20];  // yema Adán  = [630, 195]
  const cx = (yD[0] + yA[0]) / 2;  // 600
  const cy = (yD[1] + yA[1]) / 2;  // 156

  return (
    <svg
      viewBox="0 0 1200 460"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      style={{ overflow: "visible" }}
    >
      <defs>
        {/* Glow suave para toda la escena */}
        <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.8" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Halo intenso para la chispa central */}
        <filter id="glow-chispa" x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="10" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Halo de fondo en el punto de contacto */}
        <radialGradient id="grad-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor={COL_GLOW}  stopOpacity="0.30" />
          <stop offset="55%"  stopColor={COL_LINEA} stopOpacity="0.08" />
          <stop offset="100%" stopColor={COL_LINEA} stopOpacity="0.00" />
        </radialGradient>
      </defs>

      {/* Halo de fondo en el punto de contacto entre yemas */}
      <ellipse
        cx={cx} cy={cy}
        rx={120} ry={96}
        fill="url(#grad-halo)"
      />

      {/* Mano de Dios (izquierda) */}
      <g filter="url(#glow)">
        <Mano verts={GV} tris={GT} yemaIdx={20} lado="dios" />
      </g>

      {/* Mano de Adán (derecha) */}
      <g filter="url(#glow)">
        <Mano verts={AV} tris={AT} yemaIdx={20} lado="adan" />
      </g>

      {/* Línea tenue entre las dos yemas */}
      <line
        x1={yD[0]} y1={yD[1]}
        x2={yA[0]} y2={yA[1]}
        stroke={COL_GLOW}
        strokeWidth="0.8"
        strokeOpacity="0.45"
        filter="url(#glow)"
      />

      {/* Chispa de contacto — punto central */}
      <g filter="url(#glow-chispa)">
        {/* Corona exterior */}
        <circle cx={cx} cy={cy} r={22} fill="none"
          stroke={COL_GLOW} strokeWidth="1" strokeOpacity="0.4" />
        {/* Halo intermedio */}
        <circle cx={cx} cy={cy} r={10} fill={COL_GLOW} fillOpacity="0.25" />
        {/* Núcleo blanco */}
        <circle cx={cx} cy={cy} r={4}  fill={COL_BLANCO} fillOpacity="0.95" />
      </g>
    </svg>
  );
}
