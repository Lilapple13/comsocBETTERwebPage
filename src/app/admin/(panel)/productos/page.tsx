import type { Metadata } from "next";
import Link from "next/link";
import { Aviso } from "@/components/admin/Aviso";
import { requerirAdmin } from "@/lib/admin";
import { listarCampanas, listarProductos } from "@/lib/admin-data";
import { formatearSoles } from "@/lib/format";

export const metadata: Metadata = { title: "Productos" };

export default async function Productos({
  searchParams,
}: {
  searchParams: Promise<{ campana?: string; aviso?: string; error?: string }>;
}) {
  await requerirAdmin("TIENDA");
  const q = await searchParams;
  const [lista, campanas] = await Promise.all([listarProductos(q.campana), listarCampanas()]);
  return (
    <>
      <Aviso aviso={q.aviso} error={q.error} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="titulo">Productos</h1>
        <Link href={`/admin/productos/nuevo${q.campana ? `?campana=${q.campana}` : ""}`} className="boton boton-primario">Nuevo producto</Link>
      </div>
      <form method="get" className="campo mt-8 flex flex-wrap items-end gap-4">
        <div className="min-w-60">
          <label htmlFor="campana">Campaña</label>
          <select id="campana" name="campana" defaultValue={q.campana ?? ""}>
            <option value="">Todas</option>
            {campanas.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </div>
        <button className="boton boton-borde">Filtrar</button>
      </form>
      {lista.length === 0 ? (
        <p className="mt-8 text-tinta/80">No hay productos. Crea primero una campaña y luego sus productos.</p>
      ) : (
        <ul className="mt-8 border-t border-linea-fuerte">
          {lista.map((p) => (
            <li key={p.id} className="border-b border-linea">
              <Link href={`/admin/productos/${p.id}`} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4 hover:bg-hielo">
                <span className="font-bold">{p.nombre} {!p.activo && "(oculto)"}</span>
                <span className="text-sm text-tinta/80">
                  {p.campana.nombre} · {p.tipo === "PRINCIPAL" ? "Principal" : "Extra"} · {formatearSoles(Number(p.precio.toString()))} · {p.stock === null ? "sin límite" : `stock ${p.stock}`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
