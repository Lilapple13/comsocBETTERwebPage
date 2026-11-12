import Link from "next/link";
import { formatearFecha, isoFecha } from "@/lib/format";
import { CATEGORIAS, type Noticia } from "@/lib/types";

export function NoticiaFila({ noticia }: { noticia: Noticia }) {
  return (
    <li>
      <Link
        href={`/noticias/${noticia.slug}`}
        className="group grid -mx-3 gap-2 border-b border-linea px-3 py-6 transition-all duration-300 hover:bg-hielo/80 md:grid-cols-12 md:gap-8"
      >
        <div className="text-sm text-humo md:col-span-3">
          {noticia.publicadaEn && (
            <time dateTime={isoFecha(noticia.publicadaEn)}>
              {formatearFecha(noticia.publicadaEn)}
            </time>
          )}
          <span className="etiqueta mt-2 block transition-colors duration-200 group-hover:text-acento">
            {CATEGORIAS[noticia.categoria]}
          </span>
        </div>
        <div className="md:col-span-9">
          <h3 className="serif text-[1.75rem] leading-[1.15] transition-all duration-300 group-hover:translate-x-1 group-hover:text-acento">
            {noticia.titulo}
          </h3>
          <p className="mt-2 max-w-[62ch] text-hueso/80">{noticia.resumen}</p>
        </div>
      </Link>
    </li>
  );
}
