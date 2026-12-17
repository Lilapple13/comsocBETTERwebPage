"use client";

import { useSyncExternalStore } from "react";

// Lectura segura de preferencias del navegador (en el servidor devuelven false).
function useMedia(consulta: string): boolean {
  return useSyncExternalStore(
    (aviso) => {
      const mq = window.matchMedia(consulta);
      mq.addEventListener("change", aviso);
      return () => mq.removeEventListener("change", aviso);
    },
    () => window.matchMedia(consulta).matches,
    () => false,
  );
}

export const useMovimientoReducido = () => useMedia("(prefers-reduced-motion: reduce)");
export const usePantallaChica = () => useMedia("(max-width: 767px)");
export const usePantallaMuyChica = () => useMedia("(max-width: 480px)");

/** true si el navegador puede crear un contexto WebGL. */
export function useWebGL(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => {
      try {
        const c = document.createElement("canvas");
        return !!(c.getContext("webgl2") || c.getContext("webgl"));
      } catch {
        return false;
      }
    },
    () => false,
  );
}
