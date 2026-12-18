import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Aviso } from "@/components/admin/Aviso";
import { BotonConfirmar } from "@/components/admin/BotonConfirmar";
import { FormNoticia } from "@/components/admin/FormNoticia";
import { requerirAdmin } from "@/lib/admin";
import { getNoticiaAdmin } from "@/lib/admin-data";
import { archivarNoticia, eliminarNoticia, guardarNoticia } from "../actions";

export const metadata: Metadata = { title: "Editar noticia" };

export default async function EditarNoticia({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ aviso?: string; error?: string }>;
}) {
  await requerirAdmin("CONTENIDO");
  const [{ id }, { aviso, error }] = await Promise.all([params, searchParams]);
  const n = await getNoticiaAdmin(id);
  if (!n) notFound();
  return (
    <>
      <Link href="/admin/noticias" className="enlace font-bold">← Noticias</Link>
      <h1 className="titulo mt-4 mb-8">Editar noticia</h1>
      <Aviso aviso={aviso} error={error} />
      <FormNoticia accion={guardarNoticia.bind(null, n.id)} valores={n} />
      {n.estado === "PUBLICADA" && (
        <p className="mt-6">
          <Link href={`/noticias/${n.slug}`} className="enlace font-bold">Ver en el sitio</Link>
        </p>
      )}
      <div className="mt-12 max-w-3xl space-y-6 border-t border-linea-fuerte pt-6">
        {n.estado === "PUBLICADA" && (
          <form action={archivarNoticia.bind(null, n.id)}>
            <p className="mb-3 text-tinta/80">Si quieres ocultarla del sitio sin perder su contenido, pásala a borrador.</p>
            <button type="submit" className="boton boton-borde">Archivar noticia</button>
          </form>
        )}
        <form action={eliminarNoticia.bind(null, n.id)}>
          <p className="mb-3 text-tinta/80">Eliminarla la borra de la base de datos. Esta acción no se puede deshacer.</p>
          <BotonConfirmar mensaje="¿Eliminar esta noticia definitivamente?">Eliminar noticia</BotonConfirmar>
        </form>
      </div>
    </>
  );
}
