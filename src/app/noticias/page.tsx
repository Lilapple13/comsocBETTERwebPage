import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { NoticiaFila } from "@/components/NoticiaFila";
import { Reveal } from "@/components/efectos/Reveal";
import { getNoticias } from "@/lib/data";
import { CATEGORIAS, esCategoria, type CategoriaNoticia } from "@/lib/types";

export const metadata: Metadata = {
  title: "Noticias",
  description: "Anuncios, convocatorias y novedades del capítulo.",
};

export const dynamic = "force-dynamic";

export default async function Noticias({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string }>;
}) {
  const { categoria: parametro } = await searchParams;
  const categoria = esCategoria(parametro) ? parametro : undefined;
  const noticias = await getNoticias(categoria);
  const categorias = Object.keys(CATEGORIAS) as CategoriaNoticia[];

  const chip = (activo: boolean) =>
    `boton border border-linea-fuerte ${
      activo ? "bg-tinta text-papel" : "hover:bg-hielo"
    }`;

  return (
    <>
      <PageHeader
        titulo="Noticias y novedades"
        texto="Convocatorias, eventos y lo que está pasando en el capítulo."
      />
      <section className="py-16 md:py-24">
        <div className="contenedor">
          {/* Filtros de categoría con entrada escalonada */}
          <Reveal>
            <nav aria-label="Filtrar por categoría">
              <ul className="flex flex-wrap gap-2">
                <li>
                  <Link
                    href="/noticias"
                    className={chip(!categoria)}
                    aria-current={!categoria ? "page" : undefined}
                  >
                    Todas
                  </Link>
                </li>
                {categorias.map((c) => (
                  <li key={c}>
                    <Link
                      href={`/noticias?categoria=${c}`}
                      className={chip(categoria === c)}
                      aria-current={categoria === c ? "page" : undefined}
                    >
                      {CATEGORIAS[c]}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </Reveal>

          {noticias.length > 0 ? (
            /* Cada fila de noticia aparece con stagger */
            <Reveal como="ul" hijos className="mt-10 border-t border-linea-fuerte" retraso={0.1}>
              {noticias.map((n) => (
                <NoticiaFila key={n.id} noticia={n} />
              ))}
            </Reveal>
          ) : (
            <Reveal className="mt-10">
              <p className="text-xl">
                {categoria
                  ? `Todavía no hay noticias de ${CATEGORIAS[categoria].toLowerCase()}.`
                  : "Todavía no hay noticias publicadas."}
              </p>
              {categoria && (
                <Link href="/noticias" className="enlace mt-4 inline-block font-bold">
                  Ver todas las noticias
                </Link>
              )}
            </Reveal>
          )}
        </div>
      </section>
    </>
  );
}
