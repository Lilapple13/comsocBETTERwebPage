import Link from "next/link";
import { SITE } from "@/lib/site";

// Marca provisional: ficha cian con nodos conectados (red de comunicaciones).
// Sustituir por el logo oficial del capítulo cuando se tenga el archivo SVG.
export function Logo() {
  return (
    <Link
      href="/"
      className="group flex items-center gap-3 rounded focus-visible:outline-none"
      aria-label={`${SITE.nombre} ${SITE.universidad}, inicio`}
    >
      <span
        aria-hidden="true"
        className="flex size-9 items-center justify-center rounded bg-acento shadow-[0_0_12px_0_rgb(0_163_224/0.45)] transition-all duration-300 ease-out group-hover:scale-105 group-hover:shadow-[0_0_22px_0_rgb(0_163_224/0.75)]"
      >
        <svg
          viewBox="0 0 32 32"
          width="22"
          height="22"
          fill="#000"
          stroke="#000"
          className="transition-transform duration-300 ease-out group-hover:rotate-6"
        >
          <path d="M7 23 L16 8 L25 23 Z" fill="none" strokeWidth="1.8" />
          <circle cx="16" cy="8" r="3" stroke="none" />
          <circle cx="7" cy="23" r="3" stroke="none" />
          <circle cx="25" cy="23" r="3" stroke="none" />
        </svg>
      </span>
      <span className="font-serif text-xl leading-none tracking-tight text-tiza">
        {SITE.nombre}
        <span className="mt-1 block font-sans text-[0.625rem] font-medium uppercase tracking-[0.26em] text-humo transition-colors duration-200 group-hover:text-acento">
          {SITE.universidad}
        </span>
      </span>
    </Link>
  );
}
