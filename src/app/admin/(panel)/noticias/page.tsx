import type { Metadata } from "next";
import Link from "next/link";
import { Aviso } from "@/components/admin/Aviso";
import { requerirAdmin } from "@/lib/admin";
import { listarNoticiasAdmin } from "@/lib/admin-data";
import { formatearFecha } from "@/lib/format";
import { CATEGORIAS } from "@/lib/types";

export const metadata: Metadata = { title: "Noticias" };

export default async function NoticiasAdmin({
  searchParams,
}: {
  searchParams: Promise<{ aviso?: string; error?: string }>;
}) {
  await requerirAdmin("CONTENIDO");
  const { aviso, error } = await searchParams;
  const lista = await listarNoticiasAdmin();
  return (
    <>
      <Aviso aviso={aviso} error={error} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="titulo">Noticias</h1>
        <Link href="/admin/noticias/nueva" className="boton boton-primario">Nueva noticia</Link>
      </div>
      {lista.length === 0 ? (
        <p className="mt-8 text-tinta/80">Todavía no hay noticias.</p>
      ) : (
        <ul className="mt-8 border-t border-linea-fuerte">
          {lista.map((n) => (
            <li key={n.id} className="border-b border-linea">
              <Link href={`/admin/noticias/${n.id}`} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4 hover:bg-hielo">
                <span className="font-bold">{n.titulo}</span>
                <span className="text-sm text-tinta/80">
                  {CATEGORIAS[n.categoria]} · {n.estado === "PUBLICADA" ? `Publicada ${n.publicadaEn ? formatearFecha(n.publicadaEn) : ""}` : "Borrador"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
