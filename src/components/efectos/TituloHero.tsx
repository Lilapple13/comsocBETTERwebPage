"use client";

// Titular que entra letra por letra y palabra por palabra (SplitText de GSAP).
import { useRef, useSyncExternalStore } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(SplitText, useGSAP);

function useFontsReady(): boolean {
  return useSyncExternalStore(
    (cb) => {
      if (typeof document === "undefined" || !document.fonts?.ready) {
        cb();
        return () => {};
      }
      document.fonts.ready.then(cb).catch(cb);
      return () => {};
    },
    () => true,
    () => false,
  );
}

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
  const fontsReady = useFontsReady();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !fontsReady) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let division: SplitText | undefined;
        let cancelado = false;

        const animar = () => {
          if (cancelado || !el) return;
          division = SplitText.create(el, { type: "words,chars" });
          gsap.from(division.chars, {
            autoAlpha: 0,
            yPercent: 45,
            duration: 0.8,
            ease: "power4.out",
            stagger: 0.02,
            delay: 0.15,
          });
        };

        animar();

        return () => {
          cancelado = true;
          division?.revert();
        };
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [fontsReady] },
  );

  return (
    <h1 ref={ref} className={className} style={{ visibility: fontsReady ? "visible" : "hidden" }}>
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
