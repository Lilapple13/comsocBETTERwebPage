import type { Metadata } from "next";
import Link from "next/link";
import { Aviso } from "@/components/admin/Aviso";
import { FormProducto } from "@/components/admin/FormProducto";
import { requerirAdmin } from "@/lib/admin";
import { listarCampanas } from "@/lib/admin-data";
import { guardarProducto } from "../actions";

export const metadata: Metadata = { title: "Nuevo producto" };

export default async function NuevoProducto({
  searchParams,
}: {
  searchParams: Promise<{ campana?: string; aviso?: string; error?: string }>;
}) {
  await requerirAdmin("TIENDA");
  const q = await searchParams;
  const campanas = await listarCampanas();
  return (
    <>
      <Link href="/admin/productos" className="enlace font-bold">← Productos</Link>
      <h1 className="titulo mt-4 mb-8">Nuevo producto</h1>
      <Aviso aviso={q.aviso} error={q.error} />
      {campanas.length === 0 ? (
        <p className="font-bold">Primero crea una campaña.</p>
      ) : (
        <FormProducto accion={guardarProducto.bind(null, null)} campanas={campanas} campanaInicial={q.campana} />
      )}
    </>
  );
}
