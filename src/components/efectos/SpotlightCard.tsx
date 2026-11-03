"use client";

// Tarjeta con resplandor que sigue al cursor.
// Idea basada en "Spotlight Card" de React Bits (reactbits.dev, David Haz,
// licencia MIT + Commons Clause), reescrita de forma ligera con variables CSS.
import { useRef, type ReactNode } from "react";

export function SpotlightCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const alMover = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <div ref={ref} onPointerMove={alMover} className={`tarjeta ${className}`}>
      {children}
    </div>
  );
}
