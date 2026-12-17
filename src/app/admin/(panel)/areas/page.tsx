import type { Metadata } from "next";
import Link from "next/link";
import { Aviso } from "@/components/admin/Aviso";
import { requerirAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Áreas" };

export default async function AreasAdmin({
  searchParams,
}: {
  searchParams: Promise<{ aviso?: string; error?: string }>;
}) {
  await requerirAdmin("POSTULACIONES");
  const { aviso, error } = await searchParams;
  const { prisma } = await import("@/lib/prisma");
  const lista = await prisma.area.findMany({
    orderBy: { orden: "asc" },
    include: { _count: { select: { postulaciones: true } } },
  });
  return (
    <>
      <Aviso aviso={aviso} error={error} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="titulo">Áreas</h1>
        <Link href="/admin/areas/nueva" className="boton boton-primario">Nueva área</Link>
      </div>
      {lista.length === 0 ? (
        <p className="mt-8 text-tinta/80">Todavía no hay áreas.</p>
      ) : (
        <ul className="mt-8 border-t border-linea-fuerte">
          {lista.map((a) => (
            <li key={a.id} className="border-b border-linea">
              <Link href={`/admin/areas/${a.id}`} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4 hover:bg-hielo">
                <span className="font-bold">{a.orden}. {a.nombre}</span>
                <span className="text-sm text-tinta/80">
                  {a.activa ? "Visible" : "Oculta"} · {a._count.postulaciones} postulaciones
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
