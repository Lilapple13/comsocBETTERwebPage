"use client";

// Atrae suavemente el elemento hacia el cursor cuando está cerca.
// Idea basada en "Magnet" de React Bits (MIT + Commons Clause), con GSAP.
// Optimizado: usa requestAnimationFrame, cleanup correcto, y umbral adaptativo.
import { useRef, type ReactNode, useEffect } from "react";
import gsap from "gsap";

export function Magnet({
  children,
  fuerza = 0.18,
  radio = 70,
  className = "inline-block",
}: {
  children: ReactNode;
  fuerza?: number;
  radio?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reducido = useRef(false);
  const rafId = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducido.current = mq.matches;
    const listener = (e: MediaQueryListEvent) => { reducido.current = e.matches; };
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || reducido.current) return;
    
    // Solo en dispositivos con puntero fino (mouse)
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const x = gsap.quickTo(el, "x", { duration: 0.55, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: 0.55, ease: "power3.out" });
    let frame = 0;

    const alMover = (e: PointerEvent) => {
      if (reducido.current) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const distancia = Math.hypot(dx, dy);
      const umbral = Math.max(r.width, r.height) * 0.6 + radio;
      
      if (distancia >= umbral) {
        if (frame !== 0) {
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(() => { x(0); y(0); frame = 0; });
        }
        return;
      }
      
      // Curva de atracción más natural: ease-out cuadrático
      const factor = (1 - Math.pow(distancia / umbral, 2)) * fuerza;
      
      if (!frame) {
        frame = requestAnimationFrame(() => {
          x(dx * factor);
          y(dy * factor);
          frame = 0;
        });
      }
    };

    const alSalir = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => { x(0); y(0); frame = 0; });
    };

    window.addEventListener("pointermove", alMover, { passive: true });
    document.addEventListener("mouseleave", alSalir);
    return () => {
      window.removeEventListener("pointermove", alMover);
      document.removeEventListener("mouseleave", alSalir);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [fuerza, radio]);

  return (
    <span ref={ref} className={className}>
      {children}
    </span>
  );
}
