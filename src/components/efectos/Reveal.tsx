"use client";

// Aparición al hacer scroll con GSAP + ScrollTrigger. Respeta
// prefers-reduced-motion: sin movimiento, el contenido simplemente se ve.
import { useRef, type ReactNode, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface Props {
  children: ReactNode;
  className?: string;
  /** Etiqueta HTML del contenedor. */
  como?: "div" | "section" | "ul" | "ol" | "dl" | "article" | "p";
  /** true: anima cada hijo directo, escalonado, en vez del bloque entero. */
  hijos?: boolean;
  retraso?: number;
}

function useMounted(): boolean {
  return useSyncExternalStore(
    (cb) => { cb(); return () => {}; },
    () => true,
    () => false,
  );
}

export function Reveal({ children, className, como = "div", hijos = false, retraso = 0 }: Props) {
  const ref = useRef<HTMLElement>(null);
  const mounted = useMounted();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const objetivos = hijos ? Array.from(el.children) : [el];
        if (hijos && el.children.length === 0) return;
        
        // Set initial state immediately to prevent flash
        gsap.set(objetivos, { autoAlpha: 0, y: 28, scale: 0.98 });
        
        gsap.to(objetivos, {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.9,
          ease: "power4.out",
          stagger: hijos ? 0.08 : 0,
          delay: retraso,
          scrollTrigger: { trigger: el, start: "top 90%", once: true, toggleActions: "play none none none" },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  const Etiqueta = como as "div";
  return (
    <Etiqueta 
      ref={ref as React.RefObject<HTMLDivElement>} 
      className={className}
      style={{ visibility: mounted ? "visible" : "hidden" }}
    >
      {children}
    </Etiqueta>
  );
}
