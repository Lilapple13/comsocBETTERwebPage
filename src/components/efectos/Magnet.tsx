"use client";

// Atrae suavemente el elemento hacia el cursor cuando está cerca.
// Idea basada en "Magnet" de React Bits (MIT + Commons Clause), con GSAP.
import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export function Magnet({
  children,
  fuerza = 0.28,
  radio = 90,
  className = "inline-block",
}: {
  children: ReactNode;
  fuerza?: number;
  radio?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
        const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
        const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
        const alMover = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          const cerca =
            Math.abs(dx) < r.width / 2 + radio && Math.abs(dy) < r.height / 2 + radio;
          x(cerca ? dx * fuerza : 0);
          y(cerca ? dy * fuerza : 0);
        };
        const alSalir = () => {
          x(0);
          y(0);
        };
        window.addEventListener("pointermove", alMover);
        document.addEventListener("mouseleave", alSalir);
        return () => {
          window.removeEventListener("pointermove", alMover);
          document.removeEventListener("mouseleave", alSalir);
        };
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <span ref={ref} className={className}>
      {children}
    </span>
  );
}
