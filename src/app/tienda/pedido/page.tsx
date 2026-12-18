import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Reveal } from "@/components/efectos/Reveal";
import { formatearFecha, formatearSoles } from "@/lib/format";
import { getPedidoPorCodigo } from "@/lib/tienda";
import { ESTADOS_PAGO, ESTADOS_PEDIDO, METODOS_PAGO } from "@/lib/types";

export const metadata: Metadata = {
  title: "Seguir pedido",
  description: "Consulta el estado de tu pedido con el código de confirmación.",
};

export const dynamic = "force-dynamic";

export default async function SeguirPedido({
  searchParams,
}: {
  searchParams: Promise<{ codigo?: string }>;
}) {
  const { codigo: raw } = await searchParams;
  const codigo = (raw ?? "").trim().toUpperCase();
  const pedido = codigo ? await getPedidoPorCodigo(codigo) : null;

  return (
    <>
      <Reveal>
        <PageHeader
          titulo="Seguir pedido"
          texto="Ingresa el código que recibiste al confirmar tu compra, por ejemplo CAM-4076."
        />
      </Reveal>

      <section className="py-16 md:py-24">
        <div className="contenedor max-w-2xl">
          <form method="get" className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="codigo" className="sr-only">
              Código de pedido
            </label>
            <input
              id="codigo"
              name="codigo"
              type="text"
              defaultValue={codigo}
              placeholder="Ej. CAM-4076"
              autoComplete="off"
              className="campo flex-1 uppercase"
              required
            />
            <button type="submit" className="boton boton-primario shrink-0">
              Consultar estado
            </button>
          </form>

          {codigo && !pedido && (
            <div role="status" className="mt-8 border border-linea bg-papel p-6">
              <p className="font-bold text-tiza">No encontramos un pedido con el código {codigo}.</p>
              <p className="mt-2 text-humo">
                Verifica que esté escrito tal como aparece en tu mensaje de confirmación (letras, guion y números).
              </p>
            </div>
          )}

          {pedido && (
            <div className="mt-10 border border-linea bg-papel p-6 sm:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-linea pb-5">
                <div>
                  <p className="etiqueta">Pedido {pedido.codigo}</p>
                  <h2 className="mt-2 font-serif text-2xl text-tiza">{pedido.campana}</h2>
                </div>
                <span className="border border-acento px-3 py-1 font-mono text-xs uppercase tracking-wider text-acento">
                  {ESTADOS_PEDIDO[pedido.estado]}
                </span>
              </div>

              <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="etiqueta">Estado del pago</dt>
                  <dd className="mt-1 text-tiza">
                    {ESTADOS_PAGO[pedido.estadoPago]} · {METODOS_PAGO[pedido.metodoPago]}
                  </dd>
                </div>
                <div>
                  <dt className="etiqueta">Entrega</dt>
                  <dd className="mt-1 text-tiza">
                    {pedido.ubicacionEntrega}
                    {pedido.fechaEntrega ? ` · ${formatearFecha(pedido.fechaEntrega)}` : ""}
                  </dd>
                </div>
                <div>
                  <dt className="etiqueta">Registrado el</dt>
                  <dd className="mt-1 text-tiza">{formatearFecha(pedido.creadoEn)}</dd>
                </div>
                <div>
                  <dt className="etiqueta">Total</dt>
                  <dd className="mt-1 font-bold text-tiza">{formatearSoles(pedido.total)}</dd>
                </div>
              </dl>

              <div className="mt-6 border-t border-linea pt-5">
                <p className="etiqueta mb-3">Detalle</p>
                <ul className="space-y-2 text-hueso">
                  {pedido.items.map((item, idx) => (
                    <li key={`${item.nombreProducto}-${idx}`} className="flex justify-between gap-4">
                      <span>
                        {item.cantidad} × {item.nombreProducto}
                      </span>
                      <span className="font-mono text-sm">{formatearSoles(item.subtotal)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <p className="mt-10">
            <Link href="/tienda" className="enlace font-bold">
              ← Volver a la tienda
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
