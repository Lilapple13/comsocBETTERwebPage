import type { Metadata } from "next";
import Link from "next/link";
import { Aviso } from "@/components/admin/Aviso";
import { requerirAdmin } from "@/lib/admin";
import { listarCampanas } from "@/lib/admin-data";
import { formatearFecha } from "@/lib/format";

export const metadata: Metadata = { title: "Campañas" };

export default async function Campanas({
  searchParams,
}: {
  searchParams: Promise<{ aviso?: string; error?: string }>;
}) {
  await requerirAdmin("TIENDA");
  const { aviso, error } = await searchParams;
  const lista = await listarCampanas();
  const ahora = new Date();
  return (
    <>
      <Aviso aviso={aviso} error={error} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="titulo">Campañas</h1>
        <Link href="/admin/campanas/nueva" className="boton boton-primario">Nueva campaña</Link>
      </div>
      <p className="mt-4 max-w-[62ch] text-tinta/80">
        La tienda muestra la campaña que esté activa y dentro de sus fechas de venta.
      </p>
      {lista.length === 0 ? (
        <p className="mt-8 text-tinta/80">Todavía no hay campañas.</p>
      ) : (
        <ul className="mt-8 border-t border-linea-fuerte">
          {lista.map((c) => {
            const enVenta = c.activa && c.ventaDesde <= ahora && c.ventaHasta >= ahora;
            return (
              <li key={c.id} className="border-b border-linea">
                <Link href={`/admin/campanas/${c.id}`} className="block py-4 hover:bg-hielo">
                  <span className="font-bold">{c.nombre}</span>
                  <span className="block text-sm text-tinta/80">
                    {formatearFecha(c.ventaDesde)} – {formatearFecha(c.ventaHasta)} · {c._count.productos} productos · {c._count.pedidos} pedidos
                  </span>
                  <span className="block text-sm font-bold">{enVenta ? "En venta ahora" : c.activa ? "Activa, fuera de fechas" : "Inactiva"}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
