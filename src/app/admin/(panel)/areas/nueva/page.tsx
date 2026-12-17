import type { Metadata } from "next";
import Link from "next/link";
import { Aviso } from "@/components/admin/Aviso";
import { FormArea } from "@/components/admin/FormArea";
import { requerirAdmin } from "@/lib/admin";
import { guardarArea } from "../actions";

export const metadata: Metadata = { title: "Nueva área" };

export default async function NuevaArea({
  searchParams,
}: {
  searchParams: Promise<{ aviso?: string; error?: string }>;
}) {
  await requerirAdmin("POSTULACIONES");
  const { aviso, error } = await searchParams;
  return (
    <>
      <Link href="/admin/areas" className="enlace font-bold">← Áreas</Link>
      <h1 className="titulo mt-4 mb-8">Nueva área</h1>
      <Aviso aviso={aviso} error={error} />
      <FormArea accion={guardarArea.bind(null, null)} />
    </>
  );
}
