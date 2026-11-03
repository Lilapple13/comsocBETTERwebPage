import type { Metadata } from "next";
import Link from "next/link";
import { Aviso } from "@/components/admin/Aviso";
import { FormEvento } from "@/components/admin/FormEvento";
import { requerirAdmin } from "@/lib/admin";
import { guardarEvento } from "../actions";

export const metadata: Metadata = { title: "Nuevo evento" };

export default async function NuevoEvento({
  searchParams,
}: {
  searchParams: Promise<{ aviso?: string; error?: string }>;
}) {
  await requerirAdmin("CONTENIDO");
  const { aviso, error } = await searchParams;
  return (
    <>
      <Link href="/admin/eventos" className="enlace font-bold">← Eventos</Link>
      <h1 className="titulo mt-4 mb-8">Nuevo evento</h1>
      <Aviso aviso={aviso} error={error} />
      <FormEvento accion={guardarEvento.bind(null, null)} />
    </>
  );
}
