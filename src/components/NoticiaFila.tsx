import Link from "next/link";
import { formatearFecha, isoFecha } from "@/lib/format";
import { CATEGORIAS, type Noticia } from "@/lib/types";

export function NoticiaFila({ noticia }: { noticia: Noticia }) {
  return (
    <li>
      <Link
        href={`/noticias/${noticia.slug}`}
        className="group grid gap-2 border-b border-linea px-3 py-6 -mx-3 transition-all duration-300 hover:bg-hielo md:grid-cols-12 md:gap-8"
      >
        <div className="text-sm text-humo md:col-span-3">
          {noticia.publicadaEn && (
            <time dateTime={isoFecha(noticia.publicadaEn)}>
              {formatearFecha(noticia.publicadaEn)}
            </time>
          )}
          <span className="etiqueta mt-2 block">
            {CATEGORIAS[noticia.categoria]}
          </span>
        </div>
        <div className="flex gap-6 md:col-span-9">
          {noticia.portadaUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={noticia.portadaUrl}
              alt=""
              loading="lazy"
              className="hidden aspect-[4/3] w-40 shrink-0 border border-linea-fuerte object-cover sm:block"
            />
          )}
          <div>
          <h3 className="serif text-[1.75rem] leading-[1.15] transition-colors duration-300 group-hover:text-acento">
            {noticia.titulo}
          </h3>
          <p className="mt-2 max-w-[62ch] text-hueso/80">{noticia.resumen}</p>
          </div>
        </div>
      </Link>
    </li>
  );
}
