"use client";

// Cifra que sube desde 0 al entrar en pantalla ("+70", "+1K", "20"...).
// El texto final ya está en el HTML, así que sin JavaScript también se lee.
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function Contador({ valor, className }: { valor: string; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const m = valor.match(/^(\D*)(\d+)(\D*)$/);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !m) return;
      const [, antes, num, despues] = m;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const dato = { n: 0 };
        el.textContent = `${antes}0${despues}`;
        gsap.to(dato, {
          n: Number(num),
          duration: 1.6,
          ease: "power2.out",
          snap: { n: 1 },
          onUpdate: () => {
            el.textContent = `${antes}${dato.n}${despues}`;
          },
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        });
      });
      return () => {
        mm.revert();
        el.textContent = valor;
      };
    },
    { scope: ref },
  );

  return (
    <span ref={ref} className={className}>
      {valor}
    </span>
  );
}
