import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Aviso } from "@/components/admin/Aviso";
import { FormEvento } from "@/components/admin/FormEvento";
import { requerirAdmin } from "@/lib/admin";
import { getEventoAdmin } from "@/lib/admin-data";
import { guardarEvento } from "../actions";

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
    </>
  );
}
