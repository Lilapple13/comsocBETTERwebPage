"use client";

import { useEffect, useRef } from "react";

interface TurnstileApi {
  render(el: HTMLElement, opciones: Record<string, unknown>): string;
  reset(id?: string): void;
  remove(id: string): void;
}
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let carga: Promise<void> | null = null;

function cargarScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  carga ??= new Promise<void>((resolver, rechazar) => {
    const s = document.createElement("script");
    s.src = SRC;
    s.async = true;
    s.onload = () => resolver();
    s.onerror = () => {
      carga = null;
      rechazar(new Error("No cargó Turnstile"));
    };
    document.head.appendChild(s);
  });
  return carga;
}

// Casilla de verificación de Cloudflare. Al resolverse, Turnstile agrega solo
// el campo "cf-turnstile-response" al formulario que la contiene.
// `reiniciar` cambia cuando hay que pedir una verificación nueva (los tokens
// sirven una sola vez).
export function Turnstile({
  claveSitio,
  reiniciar,
}: {
  claveSitio: string;
  reiniciar: number;
}) {
  const contenedor = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);

  useEffect(() => {
    let cancelado = false;
    cargarScript()
      .then(() => {
        if (cancelado || !contenedor.current || !window.turnstile) return;
        widget.current = window.turnstile.render(contenedor.current, {
          sitekey: claveSitio,
          language: "es",
        });
      })
      .catch(() => {});
    return () => {
      cancelado = true;
      if (widget.current && window.turnstile) {
        window.turnstile.remove(widget.current);
        widget.current = null;
      }
    };
  }, [claveSitio]);

  useEffect(() => {
    if (reiniciar > 0 && widget.current) window.turnstile?.reset(widget.current);
  }, [reiniciar]);

  return <div ref={contenedor} className="min-h-[65px]" />;
}
