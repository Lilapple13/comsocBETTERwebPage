"use client";

// Titular que entra palabra por palabra (SplitText de GSAP).
import { useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(SplitText, useGSAP);

export function TituloHero({
  texto,
  acento,
  className,
}: {
  texto: string;
  /** Final del titular que se muestra en cursiva cian (una palabra o frase). */
  acento?: string;
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let division: SplitText | undefined;
        let cancelado = false;
        document.fonts.ready.then(() => {
          if (cancelado) return;
          division = SplitText.create(el, { type: "words" });
          gsap.from(division.words, {
            autoAlpha: 0,
            yPercent: 45,
            duration: 0.9,
            ease: "power4.out",
            stagger: 0.07,
            delay: 0.15,
          });
        });
        return () => {
          cancelado = true;
          division?.revert();
        };
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <h1 ref={ref} className={className}>
      {acento && texto.endsWith(acento) ? (
        <>
          {texto.slice(0, texto.length - acento.length)}
          <em className="acento">{acento}</em>
        </>
      ) : (
        texto
      )}
    </h1>
  );
}
