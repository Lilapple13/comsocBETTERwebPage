import Link from "next/link";
import { Logo } from "./Logo";
import { MobileNav } from "./MobileNav";
import { NAV } from "@/lib/site";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-linea bg-vacio/95 backdrop-blur-md">
      <div className="contenedor flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV.map((e) => (
              <li key={e.href}>
                <Link href={e.href} className="px-4 py-2 text-[0.8125rem] font-medium uppercase tracking-[0.18em] text-tiza/90 transition-colors hover:text-acento">
                  {e.nombre}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3">
          {/* En pantallas muy pequeñas, "Postular" va dentro del menú */}
          <Link href="/postular" className="boton boton-primario hidden sm:inline-flex">
            Postular
          </Link>
          <MobileNav enlaces={NAV} />
        </div>
      </div>
    </header>
  );
}
