"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

interface Props {
  enlaces: readonly { href: string; nombre: string }[];
}

// Menú para pantallas pequeñas. Se cierra al cambiar de página y con Escape.
// Guarda la ruta en la que se abrió: si la ruta cambia, el menú queda cerrado.
export function MobileNav({ enlaces }: Props) {
  const ruta = usePathname();
  const [abiertoEn, setAbiertoEn] = useState<string | null>(null);
  const abierto = abiertoEn === ruta;

  useEffect(() => {
    if (!abierto) return;
    const alPulsar = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAbiertoEn(null);
    };
    document.addEventListener("keydown", alPulsar);
    return () => document.removeEventListener("keydown", alPulsar);
  }, [abierto]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        className="boton boton-borde"
        aria-expanded={abierto}
        aria-controls="menu-movil"
        onClick={() => setAbiertoEn(abierto ? null : ruta)}
      >
        {abierto ? "Cerrar" : "Menú"}
      </button>
      {abierto && (
        <nav
          id="menu-movil"
          aria-label="Principal"
          className="menu-movil-animado absolute inset-x-0 top-full z-40 border-b border-linea-fuerte bg-papel/95 shadow-2xl backdrop-blur-md"
        >
          <ul className="contenedor flex flex-col py-2">
            {enlaces.map((e) => (
              <li key={e.href} className="border-b border-linea last:border-0">
                <Link
                  href={e.href}
                  className="block py-4 font-serif text-2xl sm:text-3xl tracking-tight text-tiza transition-all duration-200 hover:translate-x-2 hover:text-acento"
                  onClick={() => setAbiertoEn(null)}
                >
                  {e.nombre}
                </Link>
              </li>
            ))}
            <li className="py-4 md:hidden">
              <Link
                href="/postular"
                className="boton boton-primario w-full"
                onClick={() => setAbiertoEn(null)}
              >
                Postular
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
