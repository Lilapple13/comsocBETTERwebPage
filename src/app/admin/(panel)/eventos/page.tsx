import type { Metadata } from "next";
import Link from "next/link";
import { Aviso } from "@/components/admin/Aviso";
import { requerirAdmin } from "@/lib/admin";
import { listarEventosAdmin } from "@/lib/admin-data";
import { formatearFecha } from "@/lib/format";
import { TIPOS_EVENTO } from "@/lib/types";

export const metadata: Metadata = { title: "Eventos" };

export default async function EventosAdmin({
  searchParams,
}: {
  searchParams: Promise<{ aviso?: string; error?: string }>;
}) {
  await requerirAdmin("CONTENIDO");
  const { aviso, error } = await searchParams;
  const lista = await listarEventosAdmin();
  return (
    <>
      <Aviso aviso={aviso} error={error} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="titulo">Eventos</h1>
        <Link href="/admin/eventos/nuevo" className="boton boton-primario">Nuevo evento</Link>
      </div>
      {lista.length === 0 ? (
        <p className="mt-8 text-tinta/80">Todavía no hay eventos.</p>
      ) : (
        <ul className="mt-8 border-t border-linea-fuerte">
          {lista.map((e) => (
            <li key={e.id} className="border-b border-linea">
              <Link href={`/admin/eventos/${e.id}`} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4 hover:bg-hielo">
                <span className="font-bold">{e.titulo}</span>
                <span className="text-sm text-tinta/80">
                  {TIPOS_EVENTO[e.tipo]} · {formatearFecha(e.inicio)} · {e.estado === "PUBLICADA" ? "Publicado" : "Borrador"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
