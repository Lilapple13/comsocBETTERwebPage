"use client";

import type { ReactNode } from "react";

// Botón de envío que pide confirmación antes de una acción que no se deshace.
export function BotonConfirmar({
  children,
  mensaje,
  className = "boton boton-borde",
}: {
  children: ReactNode;
  mensaje: string;
  className?: string;
}) {
  return (
    <button
      className={className}
      onClick={(e) => {
        if (!window.confirm(mensaje)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
