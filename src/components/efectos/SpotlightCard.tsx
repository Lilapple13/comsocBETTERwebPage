"use client";

// Tarjeta con resplandor que sigue al cursor (estilo terminal clasificada).
// Revela una sutil iluminación radial en la superficie y escalón de borde
// al desplazarse el ratón, respetando la sobriedad editorial de IEEE ComSoc.
import { useRef, type ReactNode, useSyncExternalStore, useEffect, useState } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  como?: "div" | "article" | "li";
}

function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export function SpotlightCard({
  children,
  className = "",
  como = "div",
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);

  // En dispositivos touch, activar spotlight en tap
  useEffect(() => {
    if (reduceMotion) return;
    const el = ref.current;
    if (!el) return;
    
    const handlePointerDown = () => {
      if (window.matchMedia("(pointer: coarse)").matches) {
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        el.style.setProperty("--mx", `${cx - r.left}px`);
        el.style.setProperty("--my", `${cy - r.top}px`);
        el.style.setProperty("--spotlight-opacity", "1");
        setIsHovered(true);
      }
    };
    
    const handlePointerUp = () => {
      if (window.matchMedia("(pointer: coarse)").matches && isHovered) {
        el.style.setProperty("--spotlight-opacity", "0");
        setIsHovered(false);
      }
    };
    
    el.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointerup", handlePointerUp);
    return () => {
      el.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [reduceMotion, isHovered]);

  const alMover = (e: React.PointerEvent<HTMLElement>) => {
    if (reduceMotion) return;
    // No usar pointermove en touch (ya se maneja con pointerdown/up)
    if (window.matchMedia("(pointer: coarse)").matches) return;
    
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
    el.style.setProperty("--spotlight-opacity", "1");
    setIsHovered(true);
  };

  const alSalir = () => {
    if (reduceMotion) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--spotlight-opacity", "0");
    setIsHovered(false);
  };

  const alEntrar = () => {
    if (reduceMotion) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    setIsHovered(true);
  };

  const Etiqueta = como as "div";

  return (
    <Etiqueta
      ref={ref as React.RefObject<HTMLDivElement>}
      onPointerMove={alMover}
      onPointerLeave={alSalir}
      onPointerEnter={alEntrar}
      className={`tarjeta-spotlight ${className}`}
      style={{ "--spotlight-opacity": "0" } as React.CSSProperties}
    >
      {children}
    </Etiqueta>
  );
}
