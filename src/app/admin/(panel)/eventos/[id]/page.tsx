import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Aviso } from "@/components/admin/Aviso";
import { BotonConfirmar } from "@/components/admin/BotonConfirmar";
import { FormEvento } from "@/components/admin/FormEvento";
import { requerirAdmin } from "@/lib/admin";
import { getEventoAdmin } from "@/lib/admin-data";
import { archivarEvento, eliminarEvento, guardarEvento } from "../actions";

export const metadata: Metadata = { title: "Editar evento" };

export default async function EditarEvento({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ aviso?: string; error?: string }>;
}) {
  await requerirAdmin("CONTENIDO");
  const [{ id }, { aviso, error }] = await Promise.all([params, searchParams]);
  const e = await getEventoAdmin(id);
  if (!e) notFound();
  return (
    <>
      <Link href="/admin/eventos" className="enlace font-bold">← Eventos</Link>
      <h1 className="titulo mt-4 mb-8">Editar evento</h1>
      <Aviso aviso={aviso} error={error} />
      <FormEvento accion={guardarEvento.bind(null, e.id)} valores={e} />
      <div className="mt-12 max-w-3xl space-y-6 border-t border-linea-fuerte pt-6">
        {e.estado === "PUBLICADA" && (
          <form action={archivarEvento.bind(null, e.id)}>
            <p className="mb-3 text-tinta/80">Si quieres ocultarlo del sitio sin perder sus datos, pásalo a borrador.</p>
            <button type="submit" className="boton boton-borde">Archivar evento</button>
          </form>
        )}
        <form action={eliminarEvento.bind(null, e.id)}>
          <p className="mb-3 text-tinta/80">Eliminarlo lo borra de la base de datos. Esta acción no se puede deshacer.</p>
          <BotonConfirmar mensaje="¿Eliminar este evento definitivamente?">Eliminar evento</BotonConfirmar>
        </form>
      </div>
    </>
  );
}
