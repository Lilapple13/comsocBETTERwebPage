"use client";

// Cifra que sube desde 0 al entrar en pantalla ("+70", "+1K", "20"...).
// El texto final ya está en el HTML, así que sin JavaScript también se lee.
import { useRef, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function useMounted(): boolean {
  return useSyncExternalStore(
    (cb) => { cb(); return () => {}; },
    () => true,
    () => false,
  );
}

export function Contador({ valor, className }: { valor: string; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const m = valor.match(/^(\D*)(\d+)(\D*)$/);
  const mounted = useMounted();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !m || !mounted) return;
      const [, antes, num, despues] = m;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const dato = { n: 0 };
        el.textContent = `${antes}0${despues}`;
        gsap.to(dato, {
          n: Number(num),
          duration: 1.8,
          ease: "power3.out",
          snap: { n: 1 },
          onUpdate: () => {
            el.textContent = `${antes}${dato.n}${despues}`;
          },
          scrollTrigger: { trigger: el, start: "top 90%", once: true, toggleActions: "play none none none" },
        });
      });
      return () => {
        mm.revert();
        el.textContent = valor;
      };
    },
    { scope: ref, dependencies: [mounted] },
  );

  return (
    <span ref={ref} className={className} style={{ visibility: mounted ? "visible" : "hidden" }}>
      {valor}
    </span>
  );
}
