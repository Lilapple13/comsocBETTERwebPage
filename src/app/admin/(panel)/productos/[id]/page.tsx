import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Aviso } from "@/components/admin/Aviso";
import { FormProducto } from "@/components/admin/FormProducto";
import { requerirAdmin } from "@/lib/admin";
import { getProducto, listarCampanas } from "@/lib/admin-data";
import { guardarProducto } from "../actions";

export const metadata: Metadata = { title: "Editar producto" };

export default async function EditarProducto({
  params, searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ aviso?: string; error?: string }>;
}) {
  await requerirAdmin("TIENDA");
  const [{ id }, { aviso, error }] = await Promise.all([params, searchParams]);
  const [p, campanas] = await Promise.all([getProducto(id), listarCampanas()]);
  if (!p) notFound();
  return (
    <>
      <Link href="/admin/productos" className="enlace font-bold">← Productos</Link>
      <h1 className="titulo mt-4 mb-8">Editar producto</h1>
      <Aviso aviso={aviso} error={error} />
      <FormProducto accion={guardarProducto.bind(null, p.id)} campanas={campanas} valores={p} />
    </>
  );
}
