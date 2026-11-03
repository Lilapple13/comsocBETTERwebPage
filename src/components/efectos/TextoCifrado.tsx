"use client";

// Texto que se "descifra" al cargar (estilo terminal). Usa el plugin
// ScrambleText de GSAP. El texto real siempre está en aria-label.
import { useRef } from "react";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrambleTextPlugin, useGSAP);

export function TextoCifrado({ texto, className }: { texto: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.to(el, {
          duration: 1.4,
          delay: 0.2,
          scrambleText: { text: texto, chars: "01<>/{}", speed: 0.5, revealDelay: 0.2 },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <span className={className} aria-label={texto}>
      <span ref={ref} aria-hidden="true">
        {texto}
      </span>
    </span>
  );
}
