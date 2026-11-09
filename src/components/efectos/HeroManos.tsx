"use client";

// ─────────────────────────────────────────────────────────────────────────────
//  HeroManos.tsx  —  «La Creación de Adán» en red de telecomunicaciones
//
//  ESTRATEGIA FINAL: polygon-fill + plexus network
//  ─ Los polígonos 2D definen exactamente la silueta de cada mano.
//  ─ Se rellenan con puntos en un grid uniforme + jitter aleatorio.
//  ─ SOLO los puntos dentro del polígono se renderizan → silueta perfecta.
//  ─ Las conexiones KNN entre puntos cercanos crean la red plexus.
//  ─ El contorno del polígono se renderiza como lineSegments brillantes.
//  ─ Líneas interiores añaden el aspecto low-poly triangulado.
//
//  Transformación (orden verificado matemáticamente):
//    rotate(giro) → mirror(espejo X) → translate(dx, dy)
//  Yema Dios → mundo ≈ (−0.31, 0.64)  brazo horizontal desde izquierda ✓
//  Yema Adán → mundo ≈ (+0.49, 0.68)  brazo ascendente desde abajo-der  ✓
// ─────────────────────────────────────────────────────────────────────────────

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export type EstadoHover = "idle" | "tecnologia" | "talento" | "conexion";

type V2 = [number, number];
type V3 = [number, number, number];

// ─── Polígonos de silueta (espacio 2D local) ──────────────────────────────────
// Coordenadas locales: X = dirección dedos (+X=punta, −X=codo), Y = arriba
//
// CUERPO: antebrazo + palma + dedos curvados (medio/anular/meñique) + pulgar
// El índice extendido se define en su propio polígono (SILUETA_INDICE)

const SILUETA_CUERPO: V2[] = [
  // ── top: antebrazo → muñeca → palma-top ──
  [-3.90,  0.46],
  [-2.60,  0.47],
  [-1.10,  0.52],  // muñeca top
  [ 0.00,  0.60],  // base de la palma-top (antes del índice)
  // ── nudillo dedo medio curvado ──
  [ 0.46,  0.80],
  [ 0.72,  0.95],
  [ 1.00,  0.95],
  // ── nudillo dedo anular ──
  [ 1.24,  0.82],
  [ 1.44,  0.70],
  // ── dedo meñique ──
  [ 1.46,  0.58],
  [ 1.46,  0.38],
  // ── palma derecha ↓ ──
  [ 1.30, -0.44],
  [ 0.20, -0.52],
  [-0.60, -0.52],
  // ── pulgar ──
  [-0.82, -0.44],
  [-0.42, -0.84],
  [ 0.04, -0.96],
  [ 0.34, -0.76],
  [ 0.16, -0.36],
  // ── muñeca-bot → antebrazo-bot ──
  [-1.10, -0.48],
  [-2.60, -0.46],
  [-3.90, -0.44],
  // cierra en [-3.90, 0.46] automáticamente
];

// ÍNDICE: dedo extendido (trapezoide cónico levemente)
const SILUETA_INDICE: V2[] = [
  [ 0.18,  0.68],  // base top
  [ 3.64,  0.57],  // punta top (conica, ligeramente más baja)
  [ 3.64,  0.27],  // punta bottom
  [ 0.18,  0.32],  // base bottom
];

// Yema (punta del índice) en espacio local
const YEMA_LOCAL: V2 = [3.64, 0.42];

// Líneas de estructura interna (aspecto low-poly triangulado)
// Pares [origen, destino] en espacio local 2D
const ESTRUCTURA: [V2, V2][] = [
  // Antebrazo: secciones transversales + diagonales
  [[-2.60,  0.47], [-2.60, -0.46]],
  [[-1.60,  0.50], [-1.60, -0.47]],
  [[-3.90,  0.46], [-2.60, -0.46]],
  [[-2.60,  0.47], [-1.10, -0.48]],
  // Palma: abanico desde punto central
  [[-1.10,  0.52], [ 0.00, -0.08]],
  [[ 0.00, -0.08], [ 0.00,  0.60]],
  [[ 0.00, -0.08], [ 1.46,  0.38]],
  [[ 0.00, -0.08], [ 0.20, -0.52]],
  [[ 0.00, -0.08], [-0.60, -0.52]],
  [[-1.10,  0.52], [-0.60, -0.52]],
  // Nudillos curvados
  [[ 0.00,  0.60], [ 0.72,  0.95]],
  [[ 0.72,  0.95], [ 1.46,  0.58]],
  [[ 1.00,  0.95], [ 1.46,  0.38]],
  // Pulgar: diagonales internas
  [[-0.60, -0.52], [-0.42, -0.84]],
  [[-0.82, -0.44], [ 0.04, -0.96]],
  [[-0.42, -0.84], [ 0.34, -0.76]],
  // Índice: secciones articulares (falanges)
  [[ 1.30,  0.65], [ 1.30,  0.27]],
  [[ 2.35,  0.62], [ 2.35,  0.24]],
  [[ 3.30,  0.56], [ 3.30,  0.28]],
  // Índice: diagonales (aspecto triangulado)
  [[ 0.18,  0.68], [ 1.30,  0.27]],
  [[ 1.30,  0.65], [ 2.35,  0.24]],
  [[ 2.35,  0.62], [ 3.30,  0.28]],
  [[ 3.30,  0.56], [ 3.64,  0.27]],
];

// ─── Point-in-polygon (ray casting) ──────────────────────────────────────────
function pip(px: number, py: number, poly: V2[]): boolean {
  let inside = false;
  const n = poly.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

// ─── Relleno de silueta con grid + jitter ─────────────────────────────────────
// Genera puntos 3D (x,y,z) únicamente DENTRO de los polígonos de la mano.
// El eje Z añade profundidad sutil (dedos al frente, antebrazo plano).
function rellenarMano(
  densidad: number,
  rng: () => number,
): { pts: V3[]; intens: number[] } {
  const X0 = -3.90, X1 = 3.65;
  const Y0 = -0.98, Y1 = 0.97;
  const nx = Math.ceil((X1 - X0) * densidad);
  const ny = Math.ceil((Y1 - Y0) * densidad);

  const pts: V3[] = [];
  const intens: number[] = [];

  for (let iy = 0; iy <= ny; iy++) {
    for (let ix = 0; ix <= nx; ix++) {
      // Grid + jitter aleatorio (distribución uniforme, evita patrones)
      const px = X0 + (ix + 0.5 + (rng() - 0.5) * 0.88) / densidad;
      const py = Y0 + (iy + 0.5 + (rng() - 0.5) * 0.88) / densidad;

      const enC = pip(px, py, SILUETA_CUERPO);
      const enI = pip(px, py, SILUETA_INDICE);
      if (!enC && !enI) continue; // fuera de la mano → descartar

      let z: number;
      let it: number;

      if (enI) {
        // Dedo índice: z decrece de base (0.18) a punta (0.04), máxima intensidad
        const t = Math.max(0, Math.min(1, (px - 0.18) / 3.46));
        z  = 0.18 - t * 0.14 + (rng() - 0.5) * 0.012;
        it = 0.88 + t * 0.12;
      } else {
        // Cuerpo: varias zonas con distintos z e intensidad
        const esPulgar    = px > -0.50 && py < -0.34;
        const esAntebrazo = px < -1.10;
        const esNudillo   = py > 0.62;

        if (esPulgar) {
          z  = 0.20 + (rng() - 0.5) * 0.08;
          it = 0.68;
        } else if (esAntebrazo) {
          z  = (rng() - 0.5) * 0.04;
          // Desvanece hacia el codo (extremo izquierdo)
          const tArm = Math.max(0, (px - X0) / (-1.10 - X0));
          it = 0.12 + tArm * 0.56;
        } else if (esNudillo) {
          z  = 0.04 + (rng() - 0.5) * 0.03;
          it = 0.74;
        } else {
          // Palma
          z  = (rng() - 0.5) * 0.06;
          it = 0.68 + (rng() - 0.5) * 0.10;
        }
        z += (rng() - 0.5) * 0.012;
      }

      pts.push([px, py, Math.max(-0.3, Math.min(0.3, z))]);
      intens.push(Math.max(0.08, Math.min(1.0, it)));
    }
  }
  return { pts, intens };
}

// ─── Pseudo-RNG determinista (Mulberry32) ─────────────────────────────────────
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ─── Tipos ────────────────────────────────────────────────────────────────────
interface RedMano {
  posPts: Float32Array;         // posiciones de puntos de relleno
  colPts: Float32Array;         // colores de puntos
  lineasContorno: Float32Array; // aristas del contorno poligonal
  lineasEstructura: Float32Array; // líneas internas (low-poly)
  lineasPlexus: Float32Array;   // conexiones KNN entre puntos
  yema: THREE.Vector3;
}

interface Params { giro: number; espejo: boolean; dx: number; dy: number; }

// ─── Parámetros de posicionamiento ───────────────────────────────────────────
const P_DIOS: Params = { giro: 0.00, espejo: false, dx: -3.95, dy:  0.22 };
const P_ADAN: Params = { giro: 0.22, espejo: true,  dx:  3.95, dy: -0.52 };

// ─── Constructor de la red de mano ───────────────────────────────────────────
function construirMano(
  { giro, espejo, dx, dy }: Params,
  semilla: number,
  densidad: number,
): RedMano {
  const cosG = Math.cos(giro);
  const sinG = Math.sin(giro);
  const rng  = mulberry32(semilla);

  // Transformación CORRECTA: rotate → espejo → translate
  function xf2([lx, ly]: V2): V2 {
    const rx = lx * cosG - ly * sinG;
    const ry = lx * sinG + ly * cosG;
    return [(espejo ? -rx : rx) + dx, ry + dy];
  }
  function xf3([lx, ly, lz]: V3): V3 {
    const [wx, wy] = xf2([lx, ly]);
    return [wx, wy, lz];
  }

  // Generar puntos de relleno en espacio local → transformar a mundo
  const { pts: ptsL, intens } = rellenarMano(densidad, rng);
  const ptsW: V3[]            = ptsL.map(xf3);

  // Yema en mundo
  const [yx, yy] = xf2(YEMA_LOCAL);
  const yema = new THREE.Vector3(yx, yy, 0.04);

  // Función de color (azul → cian → blanco cerca de la yema)
  const azul   = new THREE.Color("#0369a1");
  const cian   = new THREE.Color("#00d4ff");
  const blanco = new THREE.Color("#ffffff");

  function mkCol(pt: V3, it: number): [number, number, number] {
    const d  = Math.hypot(pt[0] - yema.x, pt[1] - yema.y);
    const ny = Math.max(0, 1 - d / 2.6);
    const c  = azul.clone().lerp(cian, it).lerp(blanco, ny * 0.90);
    return [c.r, c.g, c.b];
  }

  const posPts = new Float32Array(ptsW.flatMap((v) => v));
  const colPts = new Float32Array(ptsW.flatMap((pt, i) => mkCol(pt, intens[i])));

  // ── KNN plexus (conecta puntos dentro de maxDist) ──
  const N       = ptsW.length;
  const maxDist = 0.55;
  const pares: [number, number][] = [];
  const visitados = new Set<string>();

  for (let i = 0; i < N; i++) {
    const pi = ptsW[i];
    const dists: [number, number][] = [];
    for (let j = i + 1; j < N; j++) {
      const pj = ptsW[j];
      const d  = Math.hypot(pi[0] - pj[0], pi[1] - pj[1]);
      if (d < maxDist) dists.push([d, j]);
    }
    dists.sort((a, b) => a[0] - b[0]);
    for (const [, j] of dists.slice(0, 3)) {
      const key = `${i}_${j}`;
      if (!visitados.has(key)) {
        visitados.add(key);
        pares.push([i, j]);
      }
    }
  }

  const lineasPlexus =
    pares.length > 0
      ? new Float32Array(pares.flatMap(([i, j]) => [...ptsW[i], ...ptsW[j]]))
      : new Float32Array(0);

  // ── Contorno poligonal (aristas de los polígonos de silueta) ──
  function polToLines(poly: V2[]): number[] {
    const out: number[] = [];
    for (let i = 0; i < poly.length; i++) {
      const [ax, ay] = xf2(poly[i]);
      const [bx, by] = xf2(poly[(i + 1) % poly.length]);
      out.push(ax, ay, 0, bx, by, 0);
    }
    return out;
  }

  const lineasContorno = new Float32Array([
    ...polToLines(SILUETA_CUERPO),
    ...polToLines(SILUETA_INDICE),
  ]);

  // ── Estructura interior (líneas de triangulación low-poly) ──
  const lineasEstructura = new Float32Array(
    ESTRUCTURA.flatMap(([a, b]) => {
      const [ax, ay] = xf2(a);
      const [bx, by] = xf2(b);
      return [ax, ay, 0, bx, by, 0];
    }),
  );

  return { posPts, colPts, lineasContorno, lineasEstructura, lineasPlexus, yema };
}

// ─── Texturas procedurales ────────────────────────────────────────────────────
function crearTexNodo(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0,    "rgba(255,255,255,1)");
  gr.addColorStop(0.28, "rgba(0,212,255,0.85)");
  gr.addColorStop(0.65, "rgba(0,100,200,0.22)");
  gr.addColorStop(1,    "rgba(0,0,0,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function crearTexChispa(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0,    "rgba(255,255,255,1)");
  gr.addColorStop(0.07, "rgba(200,245,255,0.95)");
  gr.addColorStop(0.22, "rgba(0,212,255,0.75)");
  gr.addColorStop(0.52, "rgba(0,80,180,0.28)");
  gr.addColorStop(1,    "rgba(0,0,0,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

// ─── Render de una mano ───────────────────────────────────────────────────────
function RenderMano({
  red,
  liviana,
  texNodo,
}: {
  red: RedMano;
  liviana: boolean;
  texNodo: THREE.CanvasTexture;
}) {
  return (
    <>
      {/* Contorno poligonal — define claramente la silueta */}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[red.lineasContorno, 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial
          color="#00ccff"
          transparent
          opacity={0.75}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      {/* Estructura interior — aspecto low-poly triangulado */}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[red.lineasEstructura, 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial
          color="#0080bb"
          transparent
          opacity={0.45}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      {/* Red plexus — conexiones entre puntos de densidad */}
      {red.lineasPlexus.length > 0 && (
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[red.lineasPlexus, 3]}
            />
          </bufferGeometry>
          <lineBasicMaterial
            color="#0369a1"
            transparent
            opacity={0.20}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </lineSegments>
      )}

      {/* Puntos de red — relleno de silueta con nodos */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[red.posPts, 3]} />
          <bufferAttribute attach="attributes-color"    args={[red.colPts, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={liviana ? 0.070 : 0.085}
          sizeAttenuation
          vertexColors
          transparent
          opacity={0.92}
          depthWrite={false}
          map={texNodo}
          alphaMap={texNodo}
          alphaTest={0.01}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  );
}

// ─── Escena Three.js ──────────────────────────────────────────────────────────
function EscenaRed({
  liviana,
  quieto,
  onHoverStateChange,
}: {
  liviana: boolean;
  quieto: boolean;
  onHoverStateChange?: (st: EstadoHover) => void;
}) {
  const ancho     = useThree((s) => s.viewport.width);
  const raizRef   = useRef<THREE.Group>(null);
  const diosRef   = useRef<THREE.Group>(null);
  const adanRef   = useRef<THREE.Group>(null);
  const coronaRef = useRef<THREE.Sprite>(null);
  const coreRef   = useRef<THREE.Sprite>(null);
  const paqRef    = useRef<THREE.Points>(null);

  const texNodo   = useMemo(() => crearTexNodo(),   []);
  const texChispa = useMemo(() => crearTexChispa(), []);

  // Densidad: liviana=7 → ~350 pts, normal=10 → ~600 pts
  const densidad = liviana ? 7 : 10;

  const redDios = useMemo(() => construirMano(P_DIOS, 101, densidad), [densidad]);
  const redAdan = useMemo(() => construirMano(P_ADAN, 202, densidad), [densidad]);

  // Paquetes de datos volando entre yemas
  const nPaq = liviana ? 7 : 12;
  const estadoPaq = useMemo(
    () =>
      Array.from({ length: nPaq }, (_, i) => ({
        t:   i / nPaq,
        dir: i % 2 === 0 ? 1 : -1,
        vel: 0.28 + (i % 4) * 0.09,
      })),
    [nPaq],
  );
  const bufPaq = useMemo(() => new Float32Array(nPaq * 3), [nPaq]);

  const hoverState = useRef<EstadoHover>("idle");
  const proxRef    = useRef(0);

  useFrame((state, dt) => {
    if (!raizRef.current) return;
    const t  = state.clock.elapsedTime;
    const px = state.pointer.x;
    const py = state.pointer.y;

    // Proximidad del cursor al centro
    const dist  = Math.hypot(px, py);
    const cerca = dist < 0.80;
    proxRef.current = THREE.MathUtils.lerp(
      proxRef.current,
      cerca ? Math.max(0, 1 - dist * 1.15) : 0,
      0.07,
    );

    // Estado de hover por cuadrante
    let estado: EstadoHover = "idle";
    if (cerca) {
      estado =
        Math.abs(px) < 0.20 && Math.abs(py) < 0.28
          ? "conexion"
          : px < -0.14
          ? "tecnologia"
          : px > 0.14
          ? "talento"
          : "conexion";
    }
    if (estado !== hoverState.current) {
      hoverState.current = estado;
      onHoverStateChange?.(estado);
    }

    if (!quieto) {
      // Leve tilt hacia el cursor
      raizRef.current.rotation.y = THREE.MathUtils.lerp(
        raizRef.current.rotation.y, px * 0.07 * proxRef.current, 0.05,
      );
      raizRef.current.rotation.x = THREE.MathUtils.lerp(
        raizRef.current.rotation.x, -py * 0.04 * proxRef.current, 0.05,
      );

      // Manos se acercan ligeramente al hacer hover
      const acer = proxRef.current * 0.28;
      const resp = Math.sin(t * 0.9) * 0.018;
      if (diosRef.current) diosRef.current.position.x =  acer + resp;
      if (adanRef.current) adanRef.current.position.x = -acer - resp;

      // Chispa de contacto en el centro
      const s = 0.42 + Math.sin(t * 2.6) * 0.05 + proxRef.current * 0.50;
      if (coronaRef.current) coronaRef.current.scale.set(s, s, 1);
      if (coreRef.current) {
        const sc = 0.11 + proxRef.current * 0.18 + Math.sin(t * 4.8) * 0.02;
        coreRef.current.scale.set(sc, sc, 1);
      }
    }

    // Paquetes de datos en arco entre yemas
    const attr = paqRef.current?.geometry.getAttribute("position") as
      | THREE.BufferAttribute
      | undefined;
    if (attr) {
      const ya = redDios.yema;
      const yb = redAdan.yema;
      const bv = 1 + proxRef.current * 1.4;
      estadoPaq.forEach((p, i) => {
        if (!quieto) p.t = (p.t + dt * p.vel * bv) % 1;
        const k    = p.dir === 1 ? p.t : 1 - p.t;
        const arco = Math.sin(k * Math.PI) * 0.14;
        bufPaq[i * 3]     = ya.x + (yb.x - ya.x) * k;
        bufPaq[i * 3 + 1] = ya.y + (yb.y - ya.y) * k + arco;
        bufPaq[i * 3 + 2] = ya.z + (yb.z - ya.z) * k;
      });
      attr.needsUpdate = true;
    }
  });

  const centroChispa = useMemo(
    () => new THREE.Vector3().lerpVectors(redDios.yema, redAdan.yema, 0.5),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [redDios.yema.x, redAdan.yema.x],
  );

  const lineaConexion = useMemo(
    () => new Float32Array([...redDios.yema.toArray(), ...redAdan.yema.toArray()]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [redDios.yema.x, redAdan.yema.x],
  );

  const escala = Math.min(1.5, Math.max(0.9, ancho / 10));

  return (
    <group ref={raizRef} scale={escala}>

      {/* ─── Mano Izquierda: Dios / Tecnología ─── */}
      <group ref={diosRef}>
        <RenderMano red={redDios} liviana={liviana} texNodo={texNodo} />
      </group>

      {/* ─── Mano Derecha: Adán / Talento ─── */}
      <group ref={adanRef}>
        <RenderMano red={redAdan} liviana={liviana} texNodo={texNodo} />
      </group>

      {/* ─── Señal entre las dos yemas ─── */}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[lineaConexion, 3]} />
        </bufferGeometry>
        <lineBasicMaterial
          color="#38bdf8"
          transparent
          opacity={0.65}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      {/* Paquetes de datos volando */}
      <points ref={paqRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[bufPaq, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={liviana ? 0.13 : 0.18}
          sizeAttenuation
          color="#ffffff"
          transparent
          opacity={1.0}
          depthWrite={false}
          map={texNodo}
          alphaMap={texNodo}
          alphaTest={0.01}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Chispa de contacto — corona celeste */}
      <sprite ref={coronaRef} position={centroChispa}>
        <spriteMaterial
          map={texChispa}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          color="#00d4ff"
          opacity={0.90}
        />
      </sprite>

      {/* Núcleo de luz blanca */}
      <sprite ref={coreRef} position={centroChispa}>
        <spriteMaterial
          map={texChispa}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          color="#ffffff"
          opacity={1.0}
        />
      </sprite>
    </group>
  );
}

// ─── Componente principal ─────────────────────────────────────────────────────
export default function HeroManos({
  pausada,
  quieto,
  liviana,
  onHoverStateChange,
}: {
  pausada: boolean;
  quieto: boolean;
  liviana: boolean;
  onHoverStateChange?: (st: EstadoHover) => void;
}) {
  return (
    <Canvas
      dpr={[1, liviana ? 1.25 : 2]}
      camera={{ position: [0, 0, 7.8], fov: 38 }}
      gl={{ antialias: !liviana, alpha: true, powerPreference: "high-performance" }}
      frameloop={pausada ? "never" : "always"}
      aria-hidden="true"
    >
      <EscenaRed
        liviana={liviana}
        quieto={quieto}
        onHoverStateChange={onHoverStateChange}
      />
    </Canvas>
  );
}
