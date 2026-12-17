import Link from "next/link";
import { SITE } from "@/lib/site";

// Logo oficial del capítulo (versión blanca sobre fondo oscuro).
export function Logo() {
  return (
    <Link
      href="/"
      className="group flex items-center rounded focus-visible:outline-none"
      aria-label={`${SITE.nombre} ${SITE.universidad}, inicio`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.png"
        alt={`${SITE.nombre} ${SITE.universidad}`}
        width={301}
        height={36}
        className="h-8 sm:h-9 w-auto object-contain transition-opacity duration-200 group-hover:opacity-85"
      />
    </Link>
  );
}
