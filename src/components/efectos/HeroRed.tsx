"use client";

// Escena 3D del portal: una red de nodos sobre una esfera, con paquetes de
// datos que viajan por las conexiones (react-three-fiber + three).
import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const CIAN = new THREE.Color("#00a3e0");
const NARANJA = new THREE.Color("#ffa400");
const TURQUESA = new THREE.Color("#00b4c8");

// Generador pseudoaleatorio con semilla: la red es siempre la misma.
function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function construirRed(cantidad: number) {
  const azar = mulberry32(2026);
  const nodos: THREE.Vector3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < cantidad; i++) {
    const y = 1 - (i / (cantidad - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    const radio = 1.75 + (azar() - 0.5) * 0.28;
    nodos.push(new THREE.Vector3(Math.cos(th) * r * radio, y * radio, Math.sin(th) * r * radio));
  }
  // Conexiones: cada nodo con sus vecinos cercanos.
  const aristas: [number, number][] = [];
  const posiciones: number[] = [];
  const umbral = cantidad > 90 ? 0.78 : 1.0;
  for (let i = 0; i < cantidad; i++) {
    for (let j = i + 1; j < cantidad; j++) {
      if (nodos[i].distanceTo(nodos[j]) < umbral) {
        aristas.push([i, j]);
        posiciones.push(nodos[i].x, nodos[i].y, nodos[i].z, nodos[j].x, nodos[j].y, nodos[j].z);
      }
    }
  }
  const puntos = new Float32Array(cantidad * 3);
  const colores = new Float32Array(cantidad * 3);
  nodos.forEach((n, i) => {
    puntos.set([n.x, n.y, n.z], i * 3);
    const c = i % 17 === 0 ? NARANJA : i % 5 === 0 ? TURQUESA : CIAN;
    colores.set([c.r, c.g, c.b], i * 3);
  });
  return { nodos, aristas, lineas: new Float32Array(posiciones), puntos, colores };
}

function Red({ cantidad, quieto }: { cantidad: number; quieto: boolean }) {
  const grupo = useRef<THREE.Group>(null);
  const paquetes = useRef<THREE.Points>(null);
  const red = useMemo(() => construirRed(cantidad), [cantidad]);

  // Paquetes de datos: cada uno recorre una arista de ida y vuelta.
  const cantidadPaquetes = 16;
  const estado = useMemo(() => {
    const azar = mulberry32(7);
    return Array.from({ length: cantidadPaquetes }, () => ({
      arista: Math.floor(azar() * red.aristas.length),
      t: azar(),
      velocidad: 0.25 + azar() * 0.35,
    }));
  }, [red]);
  const posPaquetes = useMemo(() => new Float32Array(cantidadPaquetes * 3), []);

  useFrame((s, dt) => {
    const g = grupo.current;
    if (!g) return;
    if (!quieto) {
      g.rotation.y += dt * 0.12;
      // Se inclina un poco hacia el cursor.
      g.rotation.x += (s.pointer.y * 0.35 - g.rotation.x) * 0.04;
      g.position.x += (s.pointer.x * 0.25 - g.position.x) * 0.04;
    }
    const attr = paquetes.current?.geometry.getAttribute("position") as THREE.BufferAttribute | undefined;
    if (!attr || red.aristas.length === 0) return;
    estado.forEach((p, i) => {
      if (!quieto) p.t += dt * p.velocidad;
      if (p.t > 1) {
        p.t = 0;
        p.arista = Math.floor(Math.random() * red.aristas.length);
      }
      const [a, b] = red.aristas[p.arista];
      const A = red.nodos[a];
      const B = red.nodos[b];
      posPaquetes[i * 3] = A.x + (B.x - A.x) * p.t;
      posPaquetes[i * 3 + 1] = A.y + (B.y - A.y) * p.t;
      posPaquetes[i * 3 + 2] = A.z + (B.z - A.z) * p.t;
    });
    attr.needsUpdate = true;
  });

  return (
    <group ref={grupo} rotation={[0.25, 0.6, 0]}>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[red.lineas, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#00a3e0" transparent opacity={0.22} depthWrite={false} />
      </lineSegments>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[red.puntos, 3]} />
          <bufferAttribute attach="attributes-color" args={[red.colores, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.075}
          sizeAttenuation
          vertexColors
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <points ref={paquetes}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[posPaquetes, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.13}
          sizeAttenuation
          color="#ffffff"
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

export default function HeroRed({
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
      camera={{ position: [0, 0, 5.4], fov: 45 }}
      gl={{ antialias: !liviana, alpha: true, powerPreference: "high-performance" }}
      frameloop={pausada ? "never" : quieto ? "demand" : "always"}
      aria-hidden="true"
    >
      <Red cantidad={liviana ? 70 : 130} quieto={quieto} />
    </Canvas>
  );
}
