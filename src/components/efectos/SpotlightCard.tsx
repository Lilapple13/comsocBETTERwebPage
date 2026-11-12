"use client";

// Tarjeta con resplandor que sigue al cursor (estilo terminal clasificada).
// Revela una sutil iluminación radial en la superficie y escalón de borde
// al desplazarse el ratón, respetando la sobriedad editorial de IEEE ComSoc.
import { useRef, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  como?: "div" | "article" | "li";
}

export function SpotlightCard({
  children,
  className = "",
  como = "div",
}: Props) {
  const ref = useRef<HTMLElement>(null);

  const alMover = (e: React.PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
    el.style.setProperty("--spotlight-opacity", "1");
  };

  const alSalir = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--spotlight-opacity", "0");
  };

  const Etiqueta = como as "div";

  return (
    <Etiqueta
      ref={ref as React.RefObject<HTMLDivElement>}
      onPointerMove={alMover}
      onPointerLeave={alSalir}
      className={`tarjeta-spotlight ${className}`}
    >
      {children}
    </Etiqueta>
  );
}
