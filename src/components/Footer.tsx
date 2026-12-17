import Link from "next/link";
import { Logo } from "./Logo";
import { SITE, esCorreo } from "@/lib/site";

export function Footer({ enModoEjemplo }: { enModoEjemplo: boolean }) {
  const redes = SITE.redes.filter((r) => r.url);
  return (
    <footer className="border-t border-linea bg-vacio text-tinta">
      <div className="contenedor grid gap-10 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo />
          <p className="mt-6 max-w-[40ch] text-hueso/80">
            Para enterarte de la próxima convocatoria o de nuestros eventos,
            escríbenos o sigue nuestras redes.
          </p>
          <p className="mt-4">
            {esCorreo(SITE.correo) ? (
              <a href={`mailto:${SITE.correo}`} className="enlace text-acento">
                {SITE.correo}
              </a>
            ) : (
              <span>{SITE.correo}</span>
            )}
          </p>
          {SITE.direccion && <p className="mt-1 text-humo">{SITE.direccion}</p>}
        </div>

        <nav aria-label="Capítulo" className="md:col-span-2 md:col-start-7">
          <h2 className="etiqueta">Capítulo</h2>
          <ul className="mt-4 space-y-2">
            <li><Link href="/#areas" className="enlace text-hueso/80 hover:text-acento">Áreas</Link></li>
            <li><Link href="/#logros" className="enlace text-hueso/80 hover:text-acento">Logros y aliados</Link></li>
            <li><Link href="/#preguntas" className="enlace text-hueso/80 hover:text-acento">Preguntas frecuentes</Link></li>
          </ul>
        </nav>

        <nav aria-label="Comunidad" className="md:col-span-2">
          <h2 className="etiqueta">Comunidad</h2>
          <ul className="mt-4 space-y-2">
            <li><Link href="/postular" className="enlace text-hueso/80 hover:text-acento">Postular</Link></li>
            <li><Link href="/noticias" className="enlace text-hueso/80 hover:text-acento">Noticias</Link></li>
            <li><Link href="/eventos" className="enlace text-hueso/80 hover:text-acento">Eventos</Link></li>
            <li><Link href="/tienda" className="enlace text-hueso/80 hover:text-acento">Tienda</Link></li>
          </ul>
        </nav>

        {redes.length > 0 && (
          <nav aria-label="Redes sociales" className="md:col-span-2">
            <h2 className="etiqueta">Síguenos</h2>
            <ul className="mt-4 space-y-2">
              {redes.map((r) => (
                <li key={r.nombre}>
                  <a href={r.url} className="enlace text-hueso/80 hover:text-acento" rel="noopener noreferrer" target="_blank">
                    {r.nombre}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>

      <div className="border-t border-linea">
        <div className="contenedor flex flex-wrap items-center justify-between gap-3 py-5 text-sm text-humo">
          <p>© {new Date().getFullYear()} {SITE.nombre} {SITE.universidad}</p>
          <ul className="flex gap-5">
            <li>
              <Link href="/politica-de-datos" className="enlace text-humo hover:text-acento">
                Política de datos
              </Link>
            </li>
            {SITE.enlacesExternos.map((e) => (
              <li key={e.nombre}>
                <a href={e.url} className="enlace text-humo hover:text-acento" rel="noopener noreferrer" target="_blank">
                  {e.nombre}
                </a>
              </li>
            ))}
          </ul>
        </div>
        {enModoEjemplo && (
          <p className="bg-senal px-5 py-2 text-center text-sm font-bold text-papel">
            Estás viendo datos de ejemplo: aún no hay una base de datos conectada.
          </p>
        )}
      </div>
    </footer>
  );
}
