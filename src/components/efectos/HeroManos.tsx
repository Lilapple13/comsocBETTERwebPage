"use client";

// Escena 3D del portal: dos manos formadas por una red de puntos que se
// acercan sin tocarse, y una señal que viaja entre las yemas de los dedos
// (guiño a "La creación de Adán", dibujado desde cero con react-three-fiber).
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

type V2 = [number, number];
interface Capsula {
  a: V2;
  b: V2;
  ra: number;
  rb: number;
}

// Mano que apunta hacia +x. La muñeca está en x≈0 y el índice llega a x≈3.4.
const MANO: Capsula[] = [
  // antebrazo y palma
  { a: [-2.6, -0.05], b: [-0.2, 0], ra: 0.5, rb: 0.38 },
  { a: [0.1, 0.0], b: [1.35, 0.05], ra: 0.5, rb: 0.58 },
  // índice (extendido)
  { a: [1.4, 0.42], b: [2.2, 0.5], ra: 0.19, rb: 0.17 },
  { a: [2.2, 0.5], b: [2.85, 0.5], ra: 0.17, rb: 0.15 },
  { a: [2.85, 0.5], b: [3.4, 0.46], ra: 0.15, rb: 0.12 },
  // medio
  { a: [1.45, 0.14], b: [2.2, 0.12], ra: 0.19, rb: 0.17 },
  { a: [2.2, 0.12], b: [2.75, 0.02], ra: 0.17, rb: 0.15 },
  { a: [2.75, 0.02], b: [3.1, -0.12], ra: 0.15, rb: 0.12 },
  // anular
  { a: [1.4, -0.16], b: [2.05, -0.26], ra: 0.18, rb: 0.16 },
  { a: [2.05, -0.26], b: [2.5, -0.44], ra: 0.16, rb: 0.14 },
  { a: [2.5, -0.44], b: [2.75, -0.62], ra: 0.14, rb: 0.11 },
  // meñique
  { a: [1.3, -0.42], b: [1.8, -0.6], ra: 0.16, rb: 0.14 },
  { a: [1.8, -0.6], b: [2.15, -0.8], ra: 0.14, rb: 0.12 },
  { a: [2.15, -0.8], b: [2.35, -0.98], ra: 0.12, rb: 0.1 },
  // pulgar
  { a: [0.9, -0.5], b: [1.4, -0.88], ra: 0.24, rb: 0.2 },
  { a: [1.4, -0.88], b: [1.85, -1.12], ra: 0.2, rb: 0.15 },
];
const YEMA: V2 = [3.45, 0.45];

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Mano {
  pos: Float32Array; // x,y,z por punto
  col: Float32Array; // r,g,b por punto
  lineas: Float32Array;
  aristas: [number, number][];
  yema: THREE.Vector3;
}

function construirMano(opts: {
  densidad: number;
  espejo: boolean;
  giro: number;
  dx: number;
  dy: number;
  semilla: number;
}): Mano {
  const azar = mulberry32(opts.semilla);
  const pts: THREE.Vector3[] = [];
  const brillo: number[] = [];
  const cos = Math.cos(opts.giro);
  const sin = Math.sin(opts.giro);
  const colocar = (x: number, y: number, b: number) => {
    // rotar sobre la muñeca, espejar y trasladar
    const rx = x * cos - y * sin;
    const ry = x * sin + y * cos;
    const z = (azar() - 0.5) * 0.35;
    pts.push(new THREE.Vector3((opts.espejo ? -rx : rx) + opts.dx, ry + opts.dy, z));
    // el antebrazo se desvanece hacia afuera
    const desvanece = Math.min(1, Math.max(0.12, (x + 2.6) / 2.2));
    brillo.push(b * desvanece);
  };

  for (const { a, b, ra, rb } of MANO) {
    const largo = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const rm = (ra + rb) / 2;
    const area = largo * 2 * rm + Math.PI * rm * rm;
    // interior
    const n = Math.round(area * opts.densidad);
    for (let i = 0; i < n; i++) {
      const t = azar();
      const r = (ra + (rb - ra) * t) * Math.sqrt(azar());
      const ang = azar() * Math.PI * 2;
      colocar(
        a[0] + (b[0] - a[0]) * t + Math.cos(ang) * r,
        a[1] + (b[1] - a[1]) * t + Math.sin(ang) * r,
        0.4,
      );
    }
    // contorno (más brillante) para que se lea la silueta
    const m = Math.round(largo * opts.densidad * 0.55);
    const nx = -(b[1] - a[1]) / largo;
    const ny = (b[0] - a[0]) / largo;
    for (let i = 0; i < m; i++) {
      const t = (i + azar() * 0.6) / m;
      const r = ra + (rb - ra) * t;
      for (const lado of [-1, 1]) {
        colocar(
          a[0] + (b[0] - a[0]) * t + nx * r * lado,
          a[1] + (b[1] - a[1]) * t + ny * r * lado,
          1,
        );
      }
    }
  }
  // punta del índice: nodo destacado
  const yx = YEMA[0] * cos - YEMA[1] * sin;
  const yy = YEMA[0] * sin + YEMA[1] * cos;
  const yema = new THREE.Vector3((opts.espejo ? -yx : yx) + opts.dx, yy + opts.dy, 0);

  // cada punto se une con sus 4 vecinos más cercanos
  const aristas: [number, number][] = [];
  const vistos = new Set<number>();
  const N = pts.length;
  const maxDist = 0.4;
  for (let i = 0; i < N; i++) {
    const cercanos: [number, number][] = [];
    for (let j = 0; j < N; j++) {
      if (i === j) continue;
      const d = pts[i].distanceTo(pts[j]);
      if (d < maxDist) cercanos.push([d, j]);
    }
    cercanos.sort((p, q) => p[0] - q[0]);
    for (const [, j] of cercanos.slice(0, 4)) {
      const k = i < j ? i * N + j : j * N + i;
      if (!vistos.has(k)) {
        vistos.add(k);
        aristas.push([i, j]);
      }
    }
  }
  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  const base = new THREE.Color("#cfe9f7");
  const cian = new THREE.Color("#00a3e0");
  pts.forEach((p, i) => {
    pos.set([p.x, p.y, p.z], i * 3);
    const c = base.clone().lerp(cian, i % 9 === 0 ? 0.85 : 0.0).multiplyScalar(brillo[i]);
    col.set([c.r, c.g, c.b], i * 3);
  });
  const lineas = new Float32Array(aristas.length * 6);
  aristas.forEach(([i, j], k) => {
    lineas.set([...pts[i].toArray(), ...pts[j].toArray()], k * 6);
  });
  return { pos, col, lineas, aristas, yema };
}

function textoBrillo() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.25, "rgba(0,163,224,0.8)");
  grad.addColorStop(1, "rgba(0,163,224,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function Escena({ liviana, quieto }: { liviana: boolean; quieto: boolean }) {
  const ancho = useThree((s) => s.viewport.width);
  const raiz = useRef<THREE.Group>(null);
  const izq = useRef<THREE.Group>(null);
  const der = useRef<THREE.Group>(null);
  const brillo = useRef<THREE.Sprite>(null);
  const paquetes = useRef<THREE.Points>(null);

  const densidad = liviana ? 26 : 44;
  const [manoIzq, manoDer] = useMemo(
    () => [
      // "la mano que da": firme, ligeramente alzada
      construirMano({ densidad, espejo: false, giro: 0.1, dx: -3.95, dy: 0.15, semilla: 11 }),
      // "la mano que recibe": más relajada, algo caída
      construirMano({ densidad, espejo: true, giro: -0.16, dx: 3.95, dy: -0.35, semilla: 29 }),
    ],
    [densidad],
  );
  const textura = useMemo(() => textoBrillo(), []);

  // Paquetes de datos que cruzan de una yema a la otra
  const cantidad = 5;
  const estado = useMemo(
    () => Array.from({ length: cantidad }, (_, i) => ({ t: i / cantidad, sentido: i % 2 ? 1 : -1 })),
    [],
  );
  const posPaquetes = useMemo(() => new Float32Array(cantidad * 3), []);

  // Seguimiento del scroll para zoom y convergencia progresiva de las manos
  const scrollProgreso = useRef(0);
  useEffect(() => {
    const alHacerScroll = () => {
      // Normalizamos el scroll de los primeros 700px del Hero
      const scrollMax = Math.min(window.innerHeight, 700);
      const progreso = Math.min(Math.max(window.scrollY / scrollMax, 0), 1);
      scrollProgreso.current = progreso;
    };
    window.addEventListener("scroll", alHacerScroll, { passive: true });
    alHacerScroll();
    return () => window.removeEventListener("scroll", alHacerScroll);
  }, []);

  useFrame((s, dt) => {
    const r = raiz.current;
    if (!r) return;
    const t = s.clock.elapsedTime;
    const pScroll = scrollProgreso.current;

    if (!quieto) {
      // Se inclina hacia el cursor con lerp
      r.rotation.y += (s.pointer.x * 0.18 - r.rotation.y) * 0.05;
      r.rotation.x += (-s.pointer.y * 0.1 - r.rotation.x) * 0.05;

      // Zoom por scroll: la escena se acerca en Z o escala conforme se baja
      const escalaBase = Math.min(1.4, ancho / 12.5);
      const zoomScroll = escalaBase * (1 + pScroll * 0.38);
      r.scale.set(zoomScroll, zoomScroll, zoomScroll);

      // Respiración sutil
      const dxRespiracion = Math.sin(t * 0.9) * 0.08 * (1 - pScroll * 0.5);

      // Convergencia de las manos al hacer scroll:
      // Conforme baja el scroll (pScroll -> 1), las manos se desplazan hacia el centro acortando la distancia
      const acercamientoScroll = pScroll * 0.32;

      if (izq.current) {
        izq.current.position.x = dxRespiracion + acercamientoScroll;
        izq.current.position.y = Math.sin(t * 0.7) * 0.04 - pScroll * 0.08;
      }
      if (der.current) {
        der.current.position.x = -dxRespiracion - acercamientoScroll;
        der.current.position.y = Math.sin(t * 0.7 + 1.4) * 0.05 + pScroll * 0.05;
      }
      if (brillo.current) {
        // El pulso de luz central se intensifica y expande a medida que las manos se acercan
        const e = (0.55 + Math.sin(t * 2.4) * 0.12) * (1 + pScroll * 0.8);
        brillo.current.scale.set(e, e, 1);
      }
    }
    const attr = paquetes.current?.geometry.getAttribute("position") as THREE.BufferAttribute | undefined;
    if (!attr) return;
    const A = manoIzq.yema;
    const B = manoDer.yema;
    estado.forEach((p, i) => {
      if (!quieto) p.t = (p.t + dt * 0.45) % 1;
      const k = p.sentido === 1 ? p.t : 1 - p.t;
      posPaquetes[i * 3] = A.x + (B.x - A.x) * k;
      posPaquetes[i * 3 + 1] = A.y + (B.y - A.y) * k + Math.sin(k * Math.PI) * 0.05;
      posPaquetes[i * 3 + 2] = 0.05;
    });
    attr.needsUpdate = true;
  });

  const mano = (m: Mano, ref: React.Ref<THREE.Group>) => (
    <group ref={ref}>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[m.lineas, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#0f6fa0" transparent opacity={0.45} depthWrite={false} />
      </lineSegments>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[m.pos, 3]} />
          <bufferAttribute attach="attributes-color" args={[m.col, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.07} sizeAttenuation vertexColors transparent depthWrite={false} />
      </points>
    </group>
  );

  const centro = new THREE.Vector3()
    .addVectors(manoIzq.yema, manoDer.yema)
    .multiplyScalar(0.5);

  return (
    <group ref={raiz} scale={Math.min(1.4, ancho / 12.5)}>
      {mano(manoIzq, izq)}
      {mano(manoDer, der)}
      {/* línea de señal entre las yemas */}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array([...manoIzq.yema.toArray(), ...manoDer.yema.toArray()]), 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#00a3e0" transparent opacity={0.9} />
      </lineSegments>
      <points ref={paquetes}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[posPaquetes, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.12} sizeAttenuation color="#ffffff" transparent depthWrite={false} />
      </points>
      <sprite ref={brillo} position={centro} scale={[0.55, 0.55, 1]}>
        <spriteMaterial map={textura} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
}

export default function HeroManos({
  pausada,
  quieto,
  liviana,
}: {
  pausada: boolean;
  quieto: boolean;
  liviana: boolean;
}) {
  return (
    <Canvas
      dpr={[1, liviana ? 1.25 : 1.75]}
      camera={{ position: [0, 0, 8], fov: 40 }}
      gl={{ antialias: !liviana, alpha: true, powerPreference: "high-performance" }}
      frameloop={pausada ? "never" : quieto ? "demand" : "always"}
      aria-hidden="true"
    >
      <Escena liviana={liviana} quieto={quieto} />
    </Canvas>
  );
}
