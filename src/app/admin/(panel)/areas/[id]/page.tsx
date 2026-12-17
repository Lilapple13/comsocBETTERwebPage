import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Aviso } from "@/components/admin/Aviso";
import { BotonConfirmar } from "@/components/admin/BotonConfirmar";
import { FormArea } from "@/components/admin/FormArea";
import { requerirAdmin } from "@/lib/admin";
import { eliminarArea, guardarArea } from "../actions";

export const metadata: Metadata = { title: "Editar área" };

export default async function EditarArea({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ aviso?: string; error?: string }>;
}) {
  await requerirAdmin("POSTULACIONES");
  const [{ id }, { aviso, error }] = await Promise.all([params, searchParams]);
  const { prisma } = await import("@/lib/prisma");
  const area = await prisma.area.findUnique({
    where: { id },
    include: { _count: { select: { postulaciones: true } } },
  });
  if (!area) notFound();
  return (
    <>
      <Link href="/admin/areas" className="enlace font-bold">← Áreas</Link>
      <h1 className="titulo mt-4 mb-8">Editar área</h1>
      <Aviso aviso={aviso} error={error} />
      <FormArea accion={guardarArea.bind(null, area.id)} valores={area} />
      <div className="mt-12 max-w-3xl border-t border-linea-fuerte pt-6">
        {area._count.postulaciones === 0 ? (
          <form action={eliminarArea.bind(null, area.id)}>
            <p className="mb-3 text-tinta/80">Esta área no tiene postulaciones, así que puedes eliminarla. No se puede deshacer.</p>
            <BotonConfirmar mensaje="¿Eliminar esta área definitivamente?">Eliminar área</BotonConfirmar>
          </form>
        ) : (
          <p className="text-tinta/80">
            Tiene {area._count.postulaciones} postulaciones, por eso no se puede eliminar. Para quitarla del sitio, desmarca «Área visible».
          </p>
        )}
      </div>
    </>
  );
}
