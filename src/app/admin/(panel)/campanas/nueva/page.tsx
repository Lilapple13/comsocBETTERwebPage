import type { Metadata } from "next";
import Link from "next/link";
import { Aviso } from "@/components/admin/Aviso";
import { FormCampana } from "@/components/admin/FormCampana";
import { requerirAdmin } from "@/lib/admin";
import { guardarCampana } from "../actions";

export const metadata: Metadata = { title: "Nueva campaña" };

export default async function NuevaCampana({
  searchParams,
}: {
  searchParams: Promise<{ aviso?: string; error?: string }>;
}) {
  await requerirAdmin("TIENDA");
  const { aviso, error } = await searchParams;
  return (
    <>
      <Link href="/admin/campanas" className="enlace font-bold">← Campañas</Link>
      <h1 className="titulo mt-4 mb-8">Nueva campaña</h1>
      <Aviso aviso={aviso} error={error} />
      <FormCampana accion={guardarCampana.bind(null, null)} />
    </>
  );
}
