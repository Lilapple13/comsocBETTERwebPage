import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Aviso } from "@/components/admin/Aviso";
import { BotonConfirmar } from "@/components/admin/BotonConfirmar";
import { FormProducto } from "@/components/admin/FormProducto";
import { requerirAdmin } from "@/lib/admin";
import { getProducto, listarCampanas } from "@/lib/admin-data";
import { archivarProducto, eliminarProducto, guardarProducto } from "../actions";

export const metadata: Metadata = { title: "Editar producto" };

export default async function EditarProducto({
  params, searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ aviso?: string; error?: string }>;
}) {
  await requerirAdmin("TIENDA");
  const [{ id }, { aviso, error }] = await Promise.all([params, searchParams]);
  const { prisma } = await import("@/lib/prisma");
  const [p, campanas, usados] = await Promise.all([
    getProducto(id),
    listarCampanas(),
    prisma.pedidoItem.count({ where: { productoId: id } }),
  ]);
  if (!p) notFound();
  return (
    <>
      <Link href="/admin/productos" className="enlace font-bold">← Productos</Link>
      <h1 className="titulo mt-4 mb-8">Editar producto</h1>
      <Aviso aviso={aviso} error={error} />
      <FormProducto accion={guardarProducto.bind(null, p.id)} campanas={campanas} valores={p} />
      <div className="mt-12 max-w-3xl space-y-6 border-t border-linea-fuerte pt-6">
        {p.activo && (
          <form action={archivarProducto.bind(null, p.id)}>
            <p className="mb-3 text-tinta/80">Si quieres ocultarlo de la tienda sin perder el historial, desactívalo.</p>
            <button type="submit" className="boton boton-borde">Archivar producto</button>
          </form>
        )}
        {usados === 0 ? (
          <form action={eliminarProducto.bind(null, p.id)}>
            <p className="mb-3 text-tinta/80">Este producto no tiene pedidos, así que puedes eliminarlo. No se puede deshacer.</p>
            <BotonConfirmar mensaje="¿Eliminar este producto definitivamente?">Eliminar producto</BotonConfirmar>
          </form>
        ) : (
          <p className="text-tinta/80">
            Tiene {usados} pedidos asociados, por eso no se puede eliminar. Para quitarlo de la tienda, archívalo o desmarca «Activo».
          </p>
        )}
      </div>
    </>
  );
}
