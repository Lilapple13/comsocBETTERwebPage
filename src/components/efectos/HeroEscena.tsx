"use client";

// HeroEscena.tsx — Integra las manos SVG (ManosAdanDios) en el hero.
// SVG puro, estático, sin Three.js ni canvas. Se muestra solo si el
// componente entra en el viewport (IntersectionObserver para lazy-mount).

import { useEffect, useRef, useState } from "react";
import ManosAdanDios from "./ManosAdanDios";

export function HeroEscena({ className = "" }: { className?: string }) {
  const cajaRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = cajaRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { rootMargin: "200px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={cajaRef}
      className={`relative flex items-center justify-center ${className}`}
    >
      {visible && (
        <ManosAdanDios className="h-full w-full" />
      )}
    </div>
  );
}
