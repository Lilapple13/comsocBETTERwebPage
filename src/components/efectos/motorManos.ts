// motorManos.ts — Motor de la escena de las manos del hero (Three.js puro).
//
// Todo lo que se ve sale de ./manosMalla.json, generado a partir del boceto por
// scripts/manos/generar_malla.py: la silueta exacta, las líneas internas (sin
// uñas) y una malla 3D de dos caras con densidad variable.
//
// Capas de cada mano (de atrás hacia adelante):
//   · malla: líneas finas de los triángulos (cara trasera tenue + delantera).
//   · nodos: puntos de luz en los vértices; titilan y se encienden por zonas.
//   · trazos: contorno y líneas internas como cintas de luz de grosor real.
//   · fragmentos: triángulos del borde que se desprenden y suben.
// Al centro, el punto de luz entre los índices (late). Detrás, polvo y estrellas.
//
// Profundidad: el color depende de la distancia a la cámara (claro adelante,
// azul IEEE atrás); los antebrazos se hunden en z y las manos se mecen sobre
// la yema, así que la perspectiva muestra el volumen. Los extremos del cuadro
// se desvanecen solos (en el shader, según la posición en pantalla).
//
// Este módulo no usa React: <HeroManos> crea un MotorManos, lo monta con
// <primitive> y llama a actualizar() en cada cuadro.

import * as THREE from "three";
import malla from "./manosMalla.json";

// ─── Datos ───────────────────────────────────────────────────────────────────
interface Cara {
  v: number[]; // x, y, z, recorrido (0 brazo → 1 yema)
  e: number[]; // aristas: pares de índices
  borde: number[]; // 1 = vértice de la silueta
}
interface DatosMano {
  yema: number[];
  frente: Cara;
  dorso: Cara;
  contorno: number[][]; // polilíneas: x, y, z, recorrido
  internas: number[][];
  fragmentos: number[]; // 9 números por triángulo
}
const MANOS = (malla as unknown as { manos: DatosMano[] }).manos;

export interface Entrada {
  dt: number;
  camara: THREE.PerspectiveCamera;
  ancho: number; // px CSS del lienzo
  alto: number;
  dpr: number;
  puntero: THREE.Vector2 | null; // coordenadas normalizadas (-1..1), null si el mouse no está encima
  scroll: number; // 0..1
  quieto: boolean; // prefers-reduced-motion
}

const RASTRO = 10; // puntos de la estela del mouse
const FOCOS = 4; // zonas de brillo que aparecen sobre los nodos
const FOV = 32;

// Colores sincronizados con el design system (globals.css @theme)
// Se pasan como uniforms a los shaders para consistencia visual
const COLORES = {
  hondo: new THREE.Color("#0a3a6b"),   // var(--color-marino)
  ieee: new THREE.Color("#00629b"),    // var(--color-azul)
  celeste: new THREE.Color("#00a3e0"), // var(--color-acento) / var(--color-ultramar)
  claro: new THREE.Color("#9fe0ff"),   // var(--color-turquesa) aclarado
};

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ─── Shaders ─────────────────────────────────────────────────────────────────
const COMUN = /* glsl */ `
  uniform float uTiempo;
  uniform float uMovimiento;
  uniform float uZCerca;
  uniform float uZLejos;
  uniform vec3 uHondo;
  uniform vec3 uIeee;
  uniform vec3 uCeleste;
  uniform vec3 uClaro;
  uniform vec3 uRastro[${RASTRO}];
  uniform vec4 uFocos[${FOCOS}];

  // 0 = cerca de la cámara (claro) … 1 = lejos (azul profundo)
  vec3 tono(float p) {
    p = clamp(p, 0.0, 1.0);
    if (p < 0.4) return mix(uClaro, uCeleste, p / 0.4);
    if (p < 0.75) return mix(uCeleste, uIeee, (p - 0.4) / 0.35);
    return mix(uIeee, uHondo, (p - 0.75) / 0.25);
  }
  float profundidad(vec4 mv) {
    return clamp((-mv.z - uZCerca) / (uZLejos - uZCerca), 0.0, 1.0);
  }
  // Desvanecido hacia los costados del cuadro (sin cortes rectos)
  float enCuadro(vec4 clip) {
    float x = abs(clip.x / clip.w);
    return smoothstep(1.0, 0.55, x);
  }
  // Pulsos de energía que viajan del brazo (0) a la yema (1)
  float pulsos(float rec) {
    float luz = 0.0;
    for (int i = 0; i < 3; i++) {
      float p = fract(uTiempo * 0.14 + float(i) / 3.0);
      float d = (rec - p) * 11.0;
      luz += exp(-d * d) * smoothstep(0.0, 0.2, p);
    }
    return luz * uMovimiento;
  }
  // Estela del mouse (solo la usan las líneas)
  float rastro(vec2 p) {
    float luz = 0.0;
    for (int i = 0; i < ${RASTRO}; i++) {
      vec2 d = p - uRastro[i].xy;
      luz += uRastro[i].z * exp(-dot(d, d) / 0.05);
    }
    return min(luz, 1.4);
  }
  // Zonas de brillo sobre los nodos
  float focos(vec3 p) {
    float luz = 0.0;
    for (int i = 0; i < ${FOCOS}; i++) {
      vec3 d = p - uFocos[i].xyz;
      luz += uFocos[i].w * exp(-dot(d, d) / 0.08);
    }
    return luz;
  }
`;

const FINAL = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;

const MALLA_VS = /* glsl */ `
  ${COMUN}
  attribute float aRec;
  attribute float aCara;
  varying float vLuz;
  varying float vProf;
  varying float vCuadro;
  varying float vCara;
  void main() {
    vec4 mundo = modelMatrix * vec4(position, 1.0);
    vec4 mv = viewMatrix * mundo;
    gl_Position = projectionMatrix * mv;
    vProf = profundidad(mv);
    vCuadro = enCuadro(gl_Position);
    vCara = aCara;
    vLuz = pulsos(aRec) * 0.8 + rastro(mundo.xy) * 1.5 + focos(mundo.xyz) * 0.35;
  }
`;
const MALLA_FS = /* glsl */ `
  ${COMUN}
  varying float vLuz;
  varying float vProf;
  varying float vCuadro;
  varying float vCara;
  void main() {
    float base = mix(0.34, 0.09, vCara) * (1.0 - 0.5 * vProf);
    vec3 col = tono(vProf + vCara * 0.3) * base;
    col += mix(uCeleste, uClaro, 0.6) * vLuz * mix(0.55, 0.12, vCara);
    gl_FragColor = vec4(col * vCuadro, 1.0);
    ${FINAL}
  }
`;

const NODOS_VS = /* glsl */ `
  ${COMUN}
  attribute float aRec;
  attribute float aCara;
  attribute float aBorde;
  attribute float aSemilla;
  uniform float uTam;
  uniform float uEscalaPx;
  varying float vLuz;
  varying float vProf;
  varying float vCuadro;
  void main() {
    vec4 mundo = modelMatrix * vec4(position, 1.0);
    vec4 mv = viewMatrix * mundo;
    gl_Position = projectionMatrix * mv;
    vProf = profundidad(mv);
    vCuadro = enCuadro(gl_Position);
    float titila = pow(max(0.0, sin(uTiempo * (0.45 + aSemilla * 1.3) + aSemilla * 61.0)), 18.0);
    float foco = focos(mundo.xyz);
    float luz = 0.32 + titila * 1.2 + foco * 1.5 + pulsos(aRec) * 0.7;
    luz *= mix(1.0, 0.45, aBorde) * mix(1.0, 0.3, aCara);
    vLuz = luz;
    float tam = uTam * mix(1.0, 0.6, aBorde) * mix(1.0, 0.7, aCara) * (1.0 + 0.5 * min(titila + foco, 1.5));
    gl_PointSize = tam * uEscalaPx / -mv.z;
  }
`;
const NODOS_FS = /* glsl */ `
  ${COMUN}
  varying float vLuz;
  varying float vProf;
  varying float vCuadro;
  void main() {
    vec2 q = gl_PointCoord * 2.0 - 1.0;
    float d = dot(q, q);
    if (d > 1.0) discard;
    float forma = exp(-d * 5.0) * 0.55 + exp(-d * 28.0);
    vec3 c = mix(tono(vProf), vec3(0.85, 0.97, 1.0), clamp(vLuz - 0.7, 0.0, 1.0) * 0.6);
    gl_FragColor = vec4(c * forma * vLuz * (1.0 - 0.45 * vProf) * vCuadro, 1.0);
    ${FINAL}
  }
`;

// Cintas de luz: cada segmento es un rectángulo extruido en pantalla
const TRAZOS_VS = /* glsl */ `
  ${COMUN}
  attribute vec3 aA;
  attribute vec3 aB;
  attribute float aLado;
  attribute float aExtremo;
  attribute float aRec;
  attribute float aTipo;
  uniform vec2 uResolucion;
  uniform float uDpr;
  varying float vLado;
  varying float vLuz;
  varying float vProf;
  varying float vCuadro;
  varying float vTipo;
  void main() {
    vec4 wa = modelMatrix * vec4(aA, 1.0);
    vec4 wb = modelMatrix * vec4(aB, 1.0);
    vec4 ma = viewMatrix * wa;
    vec4 mb = viewMatrix * wb;
    vec4 ca = projectionMatrix * ma;
    vec4 cb = projectionMatrix * mb;
    vec2 sa = ca.xy / ca.w * uResolucion * 0.5;
    vec2 sb = cb.xy / cb.w * uResolucion * 0.5;
    vec2 dir = sb - sa;
    float largo = length(dir);
    dir = largo > 1e-4 ? dir / largo : vec2(1.0, 0.0);
    vec2 normal = vec2(-dir.y, dir.x);
    float ancho = (aTipo < 0.5 ? 1.9 : 1.4) * uDpr;
    bool fin = aExtremo > 0.5;
    vec4 c = fin ? cb : ca;
    c.xy += normal * aLado * ancho / (uResolucion * 0.5) * c.w;
    gl_Position = c;
    vec4 mv = fin ? mb : ma;
    vec4 w = fin ? wb : wa;
    vProf = profundidad(mv);
    vCuadro = enCuadro(c);
    vLado = aLado;
    vTipo = aTipo;
    vLuz = pulsos(aRec) * 1.1 + rastro(w.xy) * 1.6;
  }
`;
const TRAZOS_FS = /* glsl */ `
  ${COMUN}
  varying float vLado;
  varying float vLuz;
  varying float vProf;
  varying float vCuadro;
  varying float vTipo;
  void main() {
    float perfil = exp(-vLado * vLado * 2.8);
    float base = (vTipo < 0.5 ? 0.75 : 0.6) * (1.0 - 0.55 * vProf);
    vec3 c = mix(uCeleste, uClaro, clamp(1.0 - vProf * 1.3, 0.0, 1.0));
    gl_FragColor = vec4(c * perfil * (base + vLuz) * vCuadro, 1.0);
    ${FINAL}
  }
`;

const FRAG_VS = /* glsl */ `
  ${COMUN}
  attribute vec3 aCentro;
  attribute vec3 aDeriva;
  attribute float aSemilla;
  uniform float uTasa;
  varying float vAlfa;
  varying float vProf;
  varying float vVida;
  float azar(float n) { return fract(sin(n) * 43758.5453); }
  void main() {
    float ciclo = uTiempo * (0.09 + aSemilla * 0.08) + aSemilla * 23.0;
    float vuelta = floor(ciclo);
    float t = fract(ciclo);
    float activo = step(azar(vuelta * 12.9898 + aSemilla * 78.233), uTasa) * uMovimiento;
    vec3 p = position - aCentro;
    float giro = t * (1.5 + aSemilla * 3.0) * (aSemilla > 0.5 ? 1.0 : -1.0);
    float cs = cos(giro), sn = sin(giro);
    p = vec3(p.x * cs - p.y * sn, p.x * sn + p.y * cs, p.z * cs) * (1.0 - 0.4 * t);
    vec3 desp = aDeriva * t + vec3(0.0, t * 0.9 + t * t * 0.7, 0.0);
    vec4 mv = modelViewMatrix * vec4(aCentro + p + desp, 1.0);
    gl_Position = projectionMatrix * mv;
    vProf = profundidad(mv);
    vVida = t;
    vAlfa = activo * smoothstep(0.0, 0.05, t) * pow(1.0 - t, 1.5) * enCuadro(gl_Position);
  }
`;
const FRAG_FS = /* glsl */ `
  ${COMUN}
  varying float vAlfa;
  varying float vProf;
  varying float vVida;
  void main() {
    vec3 c = mix(uClaro, uCeleste, vVida);
    gl_FragColor = vec4(c * vAlfa * 0.9 * (1.0 - 0.4 * vProf), 1.0);
    ${FINAL}
  }
`;

const LUZ_VS = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const LUZ_FS = /* glsl */ `
  uniform float uLatido;
  uniform vec3 uCeleste;
  uniform vec3 uClaro;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float d2 = dot(p, p);
    float nucleo = exp(-d2 * 700.0);
    float halo = exp(-d2 * 30.0) * 0.32 + exp(-sqrt(d2) * 5.0) * 0.1;
    float rayo = exp(-abs(p.y) * 90.0) * exp(-abs(p.x) * 3.0) * 0.28;
    float medio = exp(-d2 * 160.0) * 0.45;
    float k = (nucleo * 0.95 + medio + halo + rayo) * (0.55 + 0.75 * uLatido);
    vec3 c = mix(uCeleste, uClaro, clamp(halo * 3.0, 0.0, 1.0));
    c = mix(c, vec3(1.0), clamp(nucleo * 1.4, 0.0, 1.0));
    gl_FragColor = vec4(c * k, 1.0);
    ${FINAL}
  }
`;

const POLVO_VS = /* glsl */ `
  ${COMUN}
  attribute float aSemilla;
  uniform float uEscalaPx;
  uniform float uTam;
  uniform float uOrbita; // 1 = polvo que gira alrededor del centro, 0 = estrellas fijas
  varying float vLuz;
  varying float vProf;
  void main() {
    vec3 p = position;
    float a = uTiempo * (0.05 + aSemilla * 0.12) * uMovimiento * uOrbita;
    p.xy = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xy;
    p.y += sin(uTiempo * 0.4 + aSemilla * 30.0) * 0.06 * uMovimiento * uOrbita;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vProf = profundidad(mv);
    vLuz = (0.35 + 0.65 * pow(max(0.0, sin(uTiempo * (0.3 + aSemilla) + aSemilla * 50.0)), 6.0)) * enCuadro(gl_Position);
    gl_PointSize = uTam * (0.6 + aSemilla) * uEscalaPx / -mv.z;
  }
`;
const POLVO_FS = /* glsl */ `
  ${COMUN}
  varying float vLuz;
  varying float vProf;
  void main() {
    vec2 q = gl_PointCoord * 2.0 - 1.0;
    float d = dot(q, q);
    if (d > 1.0) discard;
    gl_FragColor = vec4(tono(vProf * 0.7) * exp(-d * 4.0) * vLuz * 0.6, 1.0);
    ${FINAL}
  }
`;

// ─── Motor ───────────────────────────────────────────────────────────────────
interface ManoMontada {
  pivote: THREE.Group; // gira sobre la yema
  interior: THREE.Group; // geometría (desplazada para que la yema quede en el pivote)
  yema: THREE.Vector3;
  nodos: Float32Array; // posiciones locales de los nodos del frente (para los focos)
  lado: number; // -1 izquierda, 1 derecha
}

interface Foco {
  edad: number;
  vida: number;
}

export class MotorManos {
  readonly raiz = new THREE.Group();
  private readonly U: Record<string, THREE.IUniform>;
  private readonly manos: ManoMontada[] = [];
  private readonly luz: THREE.Mesh;
  private readonly matLuz: THREE.ShaderMaterial;
  private readonly matNodos: THREE.ShaderMaterial;
  private readonly matPolvo: THREE.ShaderMaterial;
  private readonly matEstrellas: THREE.ShaderMaterial;
  private readonly matTrazos: THREE.ShaderMaterial;
  private readonly matFrag: THREE.ShaderMaterial;
  private readonly basura: { dispose(): void }[] = [];
  private readonly rastro: THREE.Vector3[];
  private readonly focos: Foco[] = [];
  private readonly azar = mulberry32(11);
  private readonly tmp = new THREE.Vector3();
  private readonly dirTmp = new THREE.Vector3();
  private rastroCabeza = 0;
  private tiempo = 0;
  private scrollSuave = 0;
  private movimiento = 1;
  private readonly ultraLiviana: boolean;

  constructor({ liviana, ultraLiviana = false }: { liviana: boolean; ultraLiviana?: boolean }) {
    this.ultraLiviana = ultraLiviana;
    this.rastro = Array.from({ length: RASTRO }, () => new THREE.Vector3(99, 99, 0));
    this.U = {
      uTiempo: { value: 0 },
      uMovimiento: { value: 1 },
      uZCerca: { value: 5 },
      uZLejos: { value: 7 },
      uHondo: { value: new THREE.Color(COLORES.hondo) },
      uIeee: { value: new THREE.Color(COLORES.ieee) },
      uCeleste: { value: new THREE.Color(COLORES.celeste) },
      uClaro: { value: new THREE.Color(COLORES.claro) },
      uRastro: { value: this.rastro },
      uFocos: { value: Array.from({ length: FOCOS }, () => new THREE.Vector4(99, 99, 99, 0)) },
      uResolucion: { value: new THREE.Vector2(1, 1) },
      uDpr: { value: 1 },
      uEscalaPx: { value: 500 },
      uTasa: { value: ultraLiviana ? 0.05 : 0.12 },
    };

    const aditivo = {
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    } as const;
    const mat = (vs: string, fs: string, extra: Record<string, THREE.IUniform> = {}, opciones = {}) => {
      const m = new THREE.ShaderMaterial({
        vertexShader: vs,
        fragmentShader: fs,
        uniforms: { ...this.U, ...extra },
        ...aditivo,
        ...opciones,
      });
      this.basura.push(m);
      return m;
    };

    const matMalla = mat(MALLA_VS, MALLA_FS);
    const tamNodos = ultraLiviana ? 0.06 : liviana ? 0.05 : 0.042;
    this.matNodos = mat(NODOS_VS, NODOS_FS, { uTam: { value: tamNodos } });
    // Las cintas se mezclan con MAX: donde dos segmentos se solapan no se duplica el brillo.
    this.matTrazos = mat(TRAZOS_VS, TRAZOS_FS, {}, {
      blending: THREE.CustomBlending,
      blendEquation: THREE.MaxEquation,
      side: THREE.DoubleSide,
    });
    this.matFrag = mat(FRAG_VS, FRAG_FS);
    this.matLuz = mat(LUZ_VS, LUZ_FS, { uLatido: { value: 0 } });
    this.matPolvo = mat(POLVO_VS, POLVO_FS, { uTam: { value: ultraLiviana ? 0.04 : 0.035 }, uOrbita: { value: 1 } });
    this.matEstrellas = mat(POLVO_VS, POLVO_FS, { uTam: { value: ultraLiviana ? 0.06 : 0.05 }, uOrbita: { value: 0 } });

    // Estrellas al fondo (dan escala y profundidad) - menos en ultra-liviano
    this.raiz.add(this.puntosSueltos(ultraLiviana ? 25 : liviana ? 60 : 140, (r) => [
      (r() - 0.5) * 22, (r() - 0.5) * 8, -2.5 - r() * 5,
    ], this.matEstrellas));

    MANOS.forEach((datos, i) => this.montarMano(datos, i === 0 ? -1 : 1, liviana, ultraLiviana, matMalla));

    // Punto de luz entre los índices
    const centro = new THREE.Vector3().addVectors(this.manos[0].yema, this.manos[1].yema).multiplyScalar(0.5);
    const plano = new THREE.PlaneGeometry(3, 3);
    this.basura.push(plano);
    this.luz = new THREE.Mesh(plano, this.matLuz);
    this.luz.position.set(centro.x, centro.y, 0.25);
    this.luz.frustumCulled = false;
    this.luz.renderOrder = 5;
    this.raiz.add(this.luz);

    // Polvo de luz alrededor del punto central - menos en ultra-liviano
    const polvo = this.puntosSueltos(ultraLiviana ? 15 : liviana ? 30 : 60, (r) => {
      const a = r() * Math.PI * 2;
      const rad = 0.15 + Math.pow(r(), 0.7) * 1.1;
      return [Math.cos(a) * rad * 1.4, Math.sin(a) * rad * 0.7, (r() - 0.5) * 0.8];
    }, this.matPolvo);
    polvo.position.copy(centro);
    this.raiz.add(polvo);

    for (let i = 0; i < FOCOS; i++) this.focos.push({ edad: this.azar() * 3, vida: 2 + this.azar() * 2 });
  }

  // ── construcción ──────────────────────────────────────────────────────────
  private puntosSueltos(n: number, pos: (r: () => number) => number[], material: THREE.ShaderMaterial) {
    const r = mulberry32(n * 7 + 3);
    const p = new Float32Array(n * 3);
    const s = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      p.set(pos(r), i * 3);
      s[i] = r();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    g.setAttribute("aSemilla", new THREE.BufferAttribute(s, 1));
    this.basura.push(g);
    const puntos = new THREE.Points(g, material);
    puntos.frustumCulled = false;
    return puntos;
  }

  private montarMano(d: DatosMano, lado: number, liviana: boolean, ultraLiviana: boolean, matMalla: THREE.ShaderMaterial) {
    const r = mulberry32(lado > 0 ? 29 : 13);
    const caras = ultraLiviana ? [d.frente] : liviana ? [d.frente] : [d.frente, d.dorso];

    // Malla (líneas) y nodos de ambas caras en un solo buffer
    const pos: number[] = [];
    const rec: number[] = [];
    const cara: number[] = [];
    const borde: number[] = [];
    const semilla: number[] = [];
    const indices: number[] = [];
    caras.forEach((c, ci) => {
      const base = pos.length / 3;
      for (let i = 0; i < c.v.length; i += 4) {
        pos.push(c.v[i], c.v[i + 1], c.v[i + 2]);
        rec.push(c.v[i + 3]);
        cara.push(ci);
        borde.push(c.borde[i / 4]);
        semilla.push(r());
      }
      for (const k of c.e) indices.push(base + k);
    });
    const gMalla = new THREE.BufferGeometry();
    gMalla.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    gMalla.setAttribute("aRec", new THREE.Float32BufferAttribute(rec, 1));
    gMalla.setAttribute("aCara", new THREE.Float32BufferAttribute(cara, 1));
    gMalla.setAttribute("aBorde", new THREE.Float32BufferAttribute(borde, 1));
    gMalla.setAttribute("aSemilla", new THREE.Float32BufferAttribute(semilla, 1));
    gMalla.setIndex(indices);
    this.basura.push(gMalla);

    const interior = new THREE.Group();
    const lineas = new THREE.LineSegments(gMalla, matMalla);
    const nodos = new THREE.Points(gMalla, this.matNodos);
    lineas.renderOrder = 1;
    nodos.renderOrder = 3;

    // Trazos de luz: contorno (tipo 0) y líneas internas (tipo 1)
    const tA: number[] = [], tB: number[] = [], tP: number[] = [];
    const tLado: number[] = [], tExt: number[] = [], tRec: number[] = [], tTipo: number[] = [];
    const tIdx: number[] = [];
    const agregar = (pl: number[], tipo: number) => {
      for (let i = 0; i + 7 < pl.length; i += 4) {
        const a = [pl[i], pl[i + 1], pl[i + 2]];
        const b = [pl[i + 4], pl[i + 5], pl[i + 6]];
        const base = tA.length / 3;
        for (const [lado, ext] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) {
          tA.push(...a);
          tB.push(...b);
          tP.push(...(ext ? b : a));
          tLado.push(lado);
          tExt.push(ext);
          tRec.push(ext ? pl[i + 7] : pl[i + 3]);
          tTipo.push(tipo);
        }
        tIdx.push(base, base + 1, base + 2, base + 2, base + 1, base + 3);
      }
    };
    d.contorno.forEach((pl) => agregar(pl, 0));
    d.internas.forEach((pl) => agregar(pl, 1));
    const gTrazos = new THREE.BufferGeometry();
    gTrazos.setAttribute("position", new THREE.Float32BufferAttribute(tP, 3));
    gTrazos.setAttribute("aA", new THREE.Float32BufferAttribute(tA, 3));
    gTrazos.setAttribute("aB", new THREE.Float32BufferAttribute(tB, 3));
    gTrazos.setAttribute("aLado", new THREE.Float32BufferAttribute(tLado, 1));
    gTrazos.setAttribute("aExtremo", new THREE.Float32BufferAttribute(tExt, 1));
    gTrazos.setAttribute("aRec", new THREE.Float32BufferAttribute(tRec, 1));
    gTrazos.setAttribute("aTipo", new THREE.Float32BufferAttribute(tTipo, 1));
    gTrazos.setIndex(tIdx);
    this.basura.push(gTrazos);
    const trazos = new THREE.Mesh(gTrazos, this.matTrazos);
    trazos.renderOrder = 2;

    // Fragmentos: triángulos del borde (3 aristas = 6 vértices cada uno)
    const f = d.fragmentos;
    const total = f.length / 9;
    const usar = ultraLiviana ? Math.min(total, 30) : liviana ? Math.min(total, 70) : total;
    const fP: number[] = [], fC: number[] = [], fD: number[] = [], fS: number[] = [];
    for (let k = 0; k < usar; k++) {
      const t = Math.floor((k * total) / usar) * 9;
      const v = [0, 1, 2].map((j) => [f[t + j * 3], f[t + j * 3 + 1], f[t + j * 3 + 2]]);
      const c = [0, 1, 2].map((j) => (v[0][j] + v[1][j] + v[2][j]) / 3);
      const deriva = [(r() - 0.5) * 0.9 + lado * -0.15, 0, (r() - 0.5) * 0.6];
      const s = r();
      for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
        fP.push(...v[a], ...v[b]);
        fC.push(...c, ...c);
        fD.push(...deriva, ...deriva);
        fS.push(s, s);
      }
    }
    const gFrag = new THREE.BufferGeometry();
    gFrag.setAttribute("position", new THREE.Float32BufferAttribute(fP, 3));
    gFrag.setAttribute("aCentro", new THREE.Float32BufferAttribute(fC, 3));
    gFrag.setAttribute("aDeriva", new THREE.Float32BufferAttribute(fD, 3));
    gFrag.setAttribute("aSemilla", new THREE.Float32BufferAttribute(fS, 1));
    this.basura.push(gFrag);
    const fragmentos = new THREE.LineSegments(gFrag, this.matFrag);
    fragmentos.renderOrder = 4;

    for (const o of [lineas, nodos, trazos, fragmentos]) {
      o.frustumCulled = false;
      interior.add(o);
    }

    const yema = new THREE.Vector3(d.yema[0], d.yema[1], d.yema[2]);
    const pivote = new THREE.Group();
    pivote.position.copy(yema);
    interior.position.copy(yema).multiplyScalar(-1);
    pivote.add(interior);
    this.raiz.add(pivote);

    const nFrente = d.frente.v.length / 4;
    const nodosFrente = new Float32Array(nFrente * 3);
    for (let i = 0; i < nFrente; i++) nodosFrente.set(d.frente.v.slice(i * 4, i * 4 + 3), i * 3);
    this.manos.push({ pivote, interior, yema, nodos: nodosFrente, lado });
  }

  // ── cada cuadro ───────────────────────────────────────────────────────────
  actualizar(e: Entrada) {
    const dt = Math.min(e.dt, 0.05);
    this.tiempo += dt;
    const t = this.tiempo;
    // Al cambiar "reducir movimiento" la transición es suave
    this.movimiento += ((e.quieto ? 0 : 1) - this.movimiento) * Math.min(1, dt * 3);
    const mov = this.movimiento;
    this.scrollSuave += ((e.quieto ? 0 : e.scroll) - this.scrollSuave) * Math.min(1, dt * 4);
    const sc = this.scrollSuave;

    // Cámara: encuadra las manos según la proporción del contenedor
    const aspecto = e.ancho / Math.max(1, e.alto);
    const altoVisible = Math.max(3.15, 8.4 / aspecto);
    const tanMitad = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const dist = altoVisible / (2 * tanMitad) - sc * 0.35 * mov;
    const cam = e.camara;
    if (cam.fov !== FOV) {
      cam.fov = FOV;
      cam.updateProjectionMatrix();
    }
    // Reducir movimiento de cámara en ultra-liviano
    const camMov = mov * (this.ultraLiviana ? 0.3 : 1);
    cam.position.set(Math.sin(t * 0.13) * 0.12 * camMov, 0.04 + Math.sin(t * 0.17) * 0.05 * camMov, dist);
    cam.lookAt(0, 0, 0);

    const U = this.U;
    U.uTiempo.value = t;
    U.uMovimiento.value = mov;
    U.uZCerca.value = dist - 0.55;
    U.uZLejos.value = dist + 1.5;
    (U.uResolucion.value as THREE.Vector2).set(e.ancho * e.dpr, e.alto * e.dpr);
    U.uDpr.value = e.dpr;
    U.uEscalaPx.value = (e.alto * e.dpr) / (2 * tanMitad);
    U.uTasa.value = this.ultraLiviana ? 0.05 : (0.1 + 0.75 * sc);

    // Manos: se mecen sobre la yema y se acercan con el scroll
    for (const m of this.manos) {
      const fase = m.lado > 0 ? 1.7 : 0;
      const separacion = (0.05 * (1 - sc) + 0.01) * mov;
      // Reducir balanceo en ultra-liviano
      const balanceoFactor = this.ultraLiviana ? 0.2 : 1;
      m.pivote.position.set(
        m.yema.x + m.lado * separacion, 
        m.yema.y + Math.sin(t * 0.5 + fase) * 0.025 * mov * balanceoFactor, 
        m.yema.z
      );
      m.pivote.rotation.set(
        Math.sin(t * 0.27 + fase) * 0.03 * mov * balanceoFactor,
        m.lado * (0.03 + Math.sin(t * 0.31 + fase) * 0.05) * mov * balanceoFactor,
        Math.sin(t * 0.23 + fase) * 0.012 * mov * balanceoFactor,
      );
    }

    // Latido doble del punto de luz (se mantiene con movimiento reducido)
    const ciclo = (t % 1.7) / 1.7;
    const latido = Math.exp(-Math.pow((ciclo - 0.08) * 13, 2)) + 0.6 * Math.exp(-Math.pow((ciclo - 0.27) * 13, 2));
    this.matLuz.uniforms.uLatido.value = latido * (e.quieto ? 0.5 : 1) + sc * 0.4;

    this.actualizarFocos(dt);
    this.actualizarRastro(e, dt);
  }

  private actualizarFocos(dt: number) {
    const valores = this.U.uFocos.value as THREE.Vector4[];
    this.focos.forEach((f, i) => {
      f.edad += dt;
      if (f.edad >= f.vida) {
        // nuevo foco sobre un nodo al azar de una de las manos
        const m = this.manos[Math.floor(this.azar() * this.manos.length)];
        const n = Math.floor(this.azar() * (m.nodos.length / 3));
        this.tmp.fromArray(m.nodos, n * 3);
        m.interior.localToWorld(this.tmp);
        valores[i].set(this.tmp.x, this.tmp.y, this.tmp.z, 0);
        f.edad = 0;
        f.vida = 1.8 + this.azar() * 2.2;
      }
      const s = Math.sin((Math.PI * f.edad) / f.vida);
      valores[i].w = s * s;
    });
  }

  private actualizarRastro(e: Entrada, dt: number) {
    const caida = Math.exp(-dt * 2.4);
    for (const p of this.rastro) p.z *= caida;
    if (!e.puntero) return;
    // punto del mouse sobre el plano z = 0
    const cam = e.camara;
    this.tmp.set(e.puntero.x, e.puntero.y, 0.5).unproject(cam);
    this.dirTmp.copy(this.tmp).sub(cam.position).normalize();
    if (Math.abs(this.dirTmp.z) < 1e-4) return;
    const k = -cam.position.z / this.dirTmp.z;
    const x = cam.position.x + this.dirTmp.x * k;
    const y = cam.position.y + this.dirTmp.y * k;
    const ultimo = this.rastro[(this.rastroCabeza + RASTRO - 1) % RASTRO];
    if (Math.hypot(ultimo.x - x, ultimo.y - y) > 0.06) {
      this.rastro[this.rastroCabeza].set(x, y, 1);
      this.rastroCabeza = (this.rastroCabeza + 1) % RASTRO;
    } else {
      ultimo.z = 1;
    }
  }

  liberar() {
    for (const b of this.basura) b.dispose();
  }
}
