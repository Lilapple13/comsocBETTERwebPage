"use client";

// Texto que se "descifra" al cargar (estilo terminal). Usa el plugin
// ScrambleText de GSAP. El texto real siempre está en aria-label.
import { useRef, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrambleTextPlugin, useGSAP);

function useMounted(): boolean {
  return useSyncExternalStore(
    (cb) => { cb(); return () => {}; },
    () => true,
    () => false,
  );
}

export function TextoCifrado({ texto, className }: { texto: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const mounted = useMounted();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !mounted) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Set initial scrambled state
        gsap.set(el, { scrambleText: { text: " ".repeat(texto.length), chars: "01<>/{}", speed: 0.6 } });
        gsap.to(el, {
          duration: 1.6,
          delay: 0.15,
          ease: "power2.out",
          scrambleText: { text: texto, chars: "01<>/{}", speed: 0.6, revealDelay: 0.15 },
        });
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [mounted] },
  );

  return (
    <span className={className} aria-label={texto}>
      <span ref={ref} aria-hidden="true" style={{ visibility: mounted ? "visible" : "hidden" }}>
        {texto}
      </span>
    </span>
  );
}
