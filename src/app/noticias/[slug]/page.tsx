import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { getNoticia } from "@/lib/data";
import { formatearFecha, isoFecha } from "@/lib/format";
import { CATEGORIAS } from "@/lib/types";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const noticia = await getNoticia(slug);
  if (!noticia) return { title: "Noticia no encontrada" };
  return {
    title: noticia.titulo,
    description: noticia.resumen,
    openGraph: {
      type: "article",
      title: noticia.titulo,
      description: noticia.resumen,
      publishedTime: noticia.publicadaEn?.toISOString(),
      ...(noticia.portadaUrl ? { images: [{ url: noticia.portadaUrl }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: noticia.titulo,
      description: noticia.resumen,
      ...(noticia.portadaUrl ? { images: [noticia.portadaUrl] } : {}),
    },
  };
}

export default async function NoticiaPagina({ params }: Props) {
  const { slug } = await params;
  const noticia = await getNoticia(slug);
  if (!noticia) notFound();

  return (
    <>
      <article>
        <header className="border-b border-linea-fuerte">
          <div className="contenedor py-14 md:py-20">
            <Link href="/noticias" className="enlace font-bold">
              Volver a noticias
            </Link>
            <p className="mt-8 text-humo">
              <span className="font-bold text-tiza">
                {CATEGORIAS[noticia.categoria]}
              </span>
              {noticia.publicadaEn && (
                <>
                  {" · "}
                  <time dateTime={isoFecha(noticia.publicadaEn)}>
                    {formatearFecha(noticia.publicadaEn)}
                  </time>
                </>
              )}
              {" · "}
              {noticia.autor}
            </p>
            <h1 className="titular mt-4 max-w-[20ch] text-[clamp(2rem,1rem+3.6vw,4rem)]">
              {noticia.titulo}
            </h1>
            <p className="mt-6 max-w-[56ch] text-xl text-hueso/80">
              {noticia.resumen}
            </p>
          </div>
        </header>

        {noticia.portadaUrl && (
          <div className="contenedor pt-10 md:pt-14">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={noticia.portadaUrl}
              alt=""
              className="aspect-[16/9] w-full border border-linea-fuerte object-cover"
            />
          </div>
        )}
        <div className="contenedor py-14 md:py-20">
          <div className="prosa prose prose-lg">
            <ReactMarkdown>{noticia.contenidoMd}</ReactMarkdown>
          </div>
          {noticia.hashtags.length > 0 && (
            <p className="mt-10 text-humo">
              {noticia.hashtags.map((h) => `#${h}`).join(" ")}
            </p>
          )}
        </div>
      </article>

      <section className="border-t border-linea-fuerte bg-hielo py-14 md:py-20">
        <div className="contenedor">
          <h2 className="titulo max-w-[20ch]">Súmate al capítulo</h2>
          <p className="mt-4 max-w-[52ch] text-hueso/80">
            Revisa cómo postular y cuándo abre la siguiente convocatoria.
          </p>
          <Link href="/postular" className="boton boton-primario mt-6">
            Ver cómo postular
          </Link>
        </div>
      </section>
    </>
  );
}
