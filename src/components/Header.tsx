import Link from "next/link";
import { Logo } from "./Logo";
import { MobileNav } from "./MobileNav";
import { NAV } from "@/lib/site";
import { Magnet } from "@/components/efectos/Magnet";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-linea bg-vacio/95 backdrop-blur-md">
      <div className="contenedor flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV.map((e) => (
              <li key={e.href}>
                <Link
                  href={e.href}
                  className="group relative px-4 py-2 text-[0.8125rem] font-medium uppercase tracking-[0.18em] text-tiza/85 transition-colors duration-200 hover:text-acento"
                >
                  {e.nombre}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 left-1/2 h-[2px] w-0 -translate-x-1/2 bg-acento transition-all duration-300 ease-out group-hover:w-2/3 group-hover:shadow-[0_0_8px_rgb(0_163_224/0.9)]"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3">
          {/* En pantallas muy pequeñas, "Postular" va dentro del menú */}
          <Magnet fuerza={0.22} radio={50} className="hidden sm:inline-flex">
            <Link href="/postular" className="boton boton-primario">
              Postular
            </Link>
          </Magnet>
          <MobileNav enlaces={NAV} />
        </div>
      </div>
    </header>
  );
}
