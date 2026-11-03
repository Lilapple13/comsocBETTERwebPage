import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Aviso } from "@/components/admin/Aviso";
import { FormCampana } from "@/components/admin/FormCampana";
import { requerirAdmin } from "@/lib/admin";
import { getCampana } from "@/lib/admin-data";
import { guardarCampana } from "../actions";

export const metadata: Metadata = { title: "Editar campaña" };

export default async function EditarCampana({
  params, searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ aviso?: string; error?: string }>;
}) {
  await requerirAdmin("TIENDA");
  const [{ id }, { aviso, error }] = await Promise.all([params, searchParams]);
  const c = await getCampana(id);
  if (!c) notFound();
  return (
    <>
      <Link href="/admin/campanas" className="enlace font-bold">← Campañas</Link>
      <h1 className="titulo mt-4 mb-8">Editar campaña</h1>
      <Aviso aviso={aviso} error={error} />
      <FormCampana accion={guardarCampana.bind(null, c.id)} valores={c} />
      <p className="mt-8">
        <Link href={`/admin/productos?campana=${c.id}`} className="enlace font-bold">Ver productos de esta campaña</Link>
      </p>
    </>
  );
}
