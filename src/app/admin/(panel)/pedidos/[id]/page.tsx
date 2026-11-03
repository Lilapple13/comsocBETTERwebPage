import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Aviso } from "@/components/admin/Aviso";
import { requerirAdmin } from "@/lib/admin";
import { getPedido } from "@/lib/admin-data";
import { formatearFecha, formatearHora, formatearSoles } from "@/lib/format";
import {
  ESTADOS_PAGO, ESTADOS_PEDIDO, METODOS_PAGO,
  type EstadoPago, type EstadoPedido,
} from "@/lib/types";
import { actualizarPedido } from "./actions";

export const metadata: Metadata = { title: "Pedido" };

function Dato({ etiqueta, valor }: { etiqueta: string; valor: React.ReactNode }) {
  return (
    <div className="border-b border-linea py-3">
      <dt className="text-sm font-bold">{etiqueta}</dt>
      <dd className="mt-0.5 break-words">{valor || "—"}</dd>
    </div>
  );
}

// Número para wa.me: solo dígitos; con 9 dígitos se asume Perú (51).
function enlaceChat(telefono: string): string {
  const d = telefono.replace(/\D/g, "");
  return `https://wa.me/${d.length === 9 ? `51${d}` : d}`;
}

export default async function DetallePedido({
  params, searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ aviso?: string; error?: string }>;
}) {
  await requerirAdmin("TIENDA");
  const [{ id }, { aviso, error }] = await Promise.all([params, searchParams]);
  const p = await getPedido(id);
  if (!p) notFound();

  return (
    <>
      <Link href="/admin/pedidos" className="enlace font-bold">← Pedidos</Link>
      <h1 className="titulo mt-4">Pedido {p.codigo}</h1>
      <p className="mt-2 text-tinta/80">{p.campana.nombre} · {formatearFecha(p.creadoEn)}, {formatearHora(p.creadoEn)}</p>
      <div className="mt-6"><Aviso aviso={aviso} error={error} /></div>

      <div className="mt-6 grid gap-12 md:grid-cols-2">
        <div>
          <h2 className="nombre text-2xl">Pedido</h2>
          <ul className="mt-3 border-t border-linea-fuerte">
            {p.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-4 border-b border-linea py-3">
                <span>{i.cantidad} × {i.nombreProducto}</span>
                <span className="font-bold">{formatearSoles(Number(i.precioUnitario.toString()) * i.cantidad)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex justify-between text-xl"><span>Total</span><strong>{formatearSoles(Number(p.total.toString()))}</strong></p>

          <h2 className="nombre mt-10 text-2xl">Cliente</h2>
          <dl className="mt-3 border-t border-linea-fuerte">
            <Dato etiqueta="Nombre" valor={p.nombreCliente} />
            <Dato etiqueta="Teléfono" valor={<>{p.telefono} · <a className="enlace" href={enlaceChat(p.telefono)} target="_blank" rel="noopener noreferrer">Abrir chat de WhatsApp</a></>} />
            <Dato etiqueta="Correo" valor={p.correo} />
            <Dato etiqueta="Entrega en" valor={p.ubicacionEntrega} />
            <Dato etiqueta="Fecha de entrega" valor={p.fechaEntrega ? formatearFecha(p.fechaEntrega) : null} />
            <Dato etiqueta="Método de pago" valor={METODOS_PAGO[p.metodoPago]} />
            <Dato etiqueta="Dedicatoria" valor={p.dedicatoria} />
            <Dato etiqueta="Nota digital" valor={p.notaDigital} />
          </dl>
        </div>

        <div>
          <h2 className="nombre text-2xl">Gestión</h2>
          <form action={actualizarPedido.bind(null, p.id)} className="campo mt-3 grid gap-4">
            <div>
              <label htmlFor="estado">Estado del pedido</label>
              <select id="estado" name="estado" defaultValue={p.estado}>
                {(Object.keys(ESTADOS_PEDIDO) as EstadoPedido[]).map((e) => <option key={e} value={e}>{ESTADOS_PEDIDO[e]}</option>)}
              </select>
              <p className="ayuda mt-1">Al cancelar, el stock de los productos se devuelve. No se puede reactivar.</p>
            </div>
            <div>
              <label htmlFor="estadoPago">Estado del pago</label>
              <select id="estadoPago" name="estadoPago" defaultValue={p.estadoPago}>
                {(Object.keys(ESTADOS_PAGO) as EstadoPago[]).map((e) => <option key={e} value={e}>{ESTADOS_PAGO[e]}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="notasInternas">Notas internas</label>
              <textarea id="notasInternas" name="notasInternas" rows={4} maxLength={2000} defaultValue={p.notasInternas ?? ""} />
            </div>
            <button className="boton boton-primario self-start">Guardar</button>
          </form>
        </div>
      </div>
    </>
  );
}
