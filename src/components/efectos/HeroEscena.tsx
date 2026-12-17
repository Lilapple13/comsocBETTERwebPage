"use client";

// Carga la escena 3D solo en el navegador, la pausa cuando no se ve y no la
// muestra si no hay WebGL (la página funciona igual sin ella).
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useMovimientoReducido, usePantallaChica, usePantallaMuyChica, useWebGL } from "./preferencias";

const HeroManos = dynamic(() => import("./HeroManos"), { ssr: false });

export function HeroEscena({ className = "" }: { className?: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const reducido = useMovimientoReducido();
  const chica = usePantallaChica();
  const muyChica = usePantallaMuyChica();
  const webgl = useWebGL();

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {
      rootMargin: "100px",
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // En móviles muy pequeños, usar modo ultra-liviano
  const liviana = chica || muyChica;
  const ultraLiviana = muyChica;

  return (
    <div ref={caja} className={`relative ${className}`} aria-hidden="true">
      {webgl && <HeroManos pausada={!visible} quieto={reducido} liviana={liviana} ultraLiviana={ultraLiviana} />}
    </div>
  );
}
