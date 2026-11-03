import type { Metadata } from "next";
import Link from "next/link";
import { Aviso } from "@/components/admin/Aviso";
import { requerirAdmin } from "@/lib/admin";
import { listarCampanas, listarPedidos } from "@/lib/admin-data";
import { formatearFecha, formatearSoles } from "@/lib/format";
import { ESTADOS_PAGO, ESTADOS_PEDIDO, type EstadoPago, type EstadoPedido } from "@/lib/types";

export const metadata: Metadata = { title: "Pedidos" };

export default async function Pedidos({
  searchParams,
}: {
  searchParams: Promise<{ campana?: string; estado?: string; pago?: string; aviso?: string; error?: string }>;
}) {
  await requerirAdmin("TIENDA");
  const q = await searchParams;
  const [lista, campanas] = await Promise.all([
    listarPedidos({ campanaId: q.campana, estado: q.estado, pago: q.pago }),
    listarCampanas(),
  ]);
  const totalLista = lista.filter((p) => p.estado !== "CANCELADO").reduce((s, p) => s + Number(p.total.toString()), 0);

  return (
    <>
      <Aviso aviso={q.aviso} error={q.error} />
      <h1 className="titulo">Pedidos</h1>
      <form method="get" className="campo mt-8 grid gap-4 sm:grid-cols-4 sm:items-end">
        <div>
          <label htmlFor="campana">Campaña</label>
          <select id="campana" name="campana" defaultValue={q.campana ?? ""}>
            <option value="">Todas</option>
            {campanas.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="estado">Estado</label>
          <select id="estado" name="estado" defaultValue={q.estado ?? ""}>
            <option value="">Todos</option>
            {(Object.keys(ESTADOS_PEDIDO) as EstadoPedido[]).map((e) => <option key={e} value={e}>{ESTADOS_PEDIDO[e]}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="pago">Pago</label>
          <select id="pago" name="pago" defaultValue={q.pago ?? ""}>
            <option value="">Todos</option>
            {(Object.keys(ESTADOS_PAGO) as EstadoPago[]).map((e) => <option key={e} value={e}>{ESTADOS_PAGO[e]}</option>)}
          </select>
        </div>
        <button className="boton boton-primario">Filtrar</button>
      </form>

      {lista.length === 0 ? (
        <p className="mt-10 text-tinta/80">No hay pedidos con esos filtros.</p>
      ) : (
        <>
          <p className="mt-8 text-tinta/80">{lista.length} pedidos · Suma sin cancelados: <strong>{formatearSoles(totalLista)}</strong></p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[44rem] border-collapse text-left">
              <caption className="sr-only">Pedidos de la tienda</caption>
              <thead>
                <tr className="border-b border-linea-fuerte">
                  <th scope="col" className="py-2 pr-4">Código</th>
                  <th scope="col" className="py-2 pr-4">Fecha</th>
                  <th scope="col" className="py-2 pr-4">Cliente</th>
                  <th scope="col" className="py-2 pr-4">Total</th>
                  <th scope="col" className="py-2 pr-4">Pago</th>
                  <th scope="col" className="py-2">Estado</th>
                </tr>
              </thead>
              <tbody>
                {lista.map((p) => (
                  <tr key={p.id} className="border-b border-linea">
                    <td className="py-3 pr-4"><Link href={`/admin/pedidos/${p.id}`} className="enlace font-bold">{p.codigo}</Link></td>
                    <td className="py-3 pr-4 whitespace-nowrap">{formatearFecha(p.creadoEn)}</td>
                    <td className="py-3 pr-4">{p.nombreCliente}</td>
                    <td className="py-3 pr-4 whitespace-nowrap">{formatearSoles(Number(p.total.toString()))}</td>
                    <td className="py-3 pr-4">{ESTADOS_PAGO[p.estadoPago]}</td>
                    <td className="py-3 font-bold">{ESTADOS_PEDIDO[p.estado]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
