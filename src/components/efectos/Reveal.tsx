"use client";

// Aparición al hacer scroll con GSAP + ScrollTrigger. Respeta
// prefers-reduced-motion: sin movimiento, el contenido simplemente se ve.
import { useRef, type ReactNode } from "react";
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

export function Reveal({ children, className, como = "div", hijos = false, retraso = 0 }: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const objetivos = hijos ? Array.from(el.children) : el;
        if (hijos && el.children.length === 0) return;
        gsap.from(objetivos, {
          autoAlpha: 0,
          y: 36,
          duration: 0.85,
          ease: "power3.out",
          stagger: hijos ? 0.09 : 0,
          delay: retraso,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  const Etiqueta = como as "div";
  return (
    <Etiqueta ref={ref as React.RefObject<HTMLDivElement>} className={className}>
      {children}
    </Etiqueta>
  );
}
