// Ilustración de semitono: esferas hechas de puntos cuyo tamaño depende de la
// luz, como una imagen de 1 bit. Se calcula al renderizar, sin imágenes.

interface Esfera {
  cx: number;
  cy: number;
  r: number;
  clase: string;
}

const PASO = 16;
const COLUMNAS = 34;
const FILAS = 30;
const ANCHO = COLUMNAS * PASO;
const ALTO = FILAS * PASO;

// Luz desde arriba a la izquierda
const LUZ = (() => {
  const x = -0.55;
  const y = -0.62;
  const z = 0.56;
  const n = Math.hypot(x, y, z);
  return { x: x / n, y: y / n, z: z / n };
})();

const ESFERAS: Esfera[] = [
  { cx: 11.6 * PASO, cy: 16 * PASO, r: 12.2 * PASO, clase: "fill-ultramar" },
  { cx: 28.6 * PASO, cy: 5.4 * PASO, r: 4.4 * PASO, clase: "fill-senal" },
];

function puntos() {
  const salida: { x: number; y: number; r: number; clase: string }[] = [];
  for (let fila = 0; fila < FILAS; fila++) {
    for (let col = 0; col < COLUMNAS; col++) {
      const x = col * PASO + PASO / 2;
      const y = fila * PASO + PASO / 2;
      let dibujado = false;
      for (const e of ESFERAS) {
        const dx = (x - e.cx) / e.r;
        const dy = (y - e.cy) / e.r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        const luz = Math.max(0, dx * LUZ.x + dy * LUZ.y + z * LUZ.z);
        // Más sombra, punto más grande
        const radio = (PASO / 2) * 0.98 * Math.pow(1 - luz * 0.92, 0.85);
        if (radio > 0.5) {
          salida.push({ x, y, r: radio, clase: e.clase });
        }
        dibujado = true;
        break;
      }
      if (!dibujado) {
        // Retícula de fondo, muy tenue
        salida.push({ x, y, r: 1.1, clase: "fill-tinta/20" });
      }
    }
  }
  return salida;
}

export function Semitono({ className = "" }: { className?: string }) {
  const lista = puntos();
  return (
    <svg
      viewBox={`0 0 ${ANCHO} ${ALTO}`}
      className={`semitono ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      {lista.map((p, i) => (
        <circle
          key={i}
          cx={p.x.toFixed(1)}
          cy={p.y.toFixed(1)}
          r={p.r.toFixed(2)}
          className={p.clase}
        />
      ))}
    </svg>
  );
}
