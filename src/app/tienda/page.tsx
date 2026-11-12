import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { TiendaCliente } from "@/components/TiendaCliente";
import { formatearFecha } from "@/lib/format";
import { getCampanaActiva } from "@/lib/tienda";
import { claveSitio } from "@/lib/turnstile";
import { Reveal } from "@/components/efectos/Reveal";

export const metadata: Metadata = {
  title: "Tienda",
  description: "La tienda del capítulo: pedidos por campaña.",
};
export const dynamic = "force-dynamic";

export default async function Tienda() {
  const campana = await getCampanaActiva();
  const clave = claveSitio();

  if (!campana) {
    return (
      <>
        <Reveal><PageHeader titulo="Tienda del capítulo" /></Reveal>
        <section className="py-16 md:py-24">
          <div className="contenedor max-w-[56ch]">
            <h2 className="titulo">No hay una campaña abierta</h2>
            <p className="mt-4 text-xl text-hueso/80">
              Cuando abramos la siguiente campaña, podrás ver los productos y
              hacer tu pedido desde esta página.
            </p>
            <Link href="/noticias" className="boton boton-primario mt-6">Leer las noticias</Link>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <Reveal>
        <PageHeader
          titulo={campana.nombre}
          texto={
            campana.descripcion ??
            `Pedidos hasta el ${formatearFecha(campana.ventaHasta)}.`
          }
        />
      </Reveal>
      <section className="py-16 md:py-24">
        <Reveal className="contenedor max-w-4xl">
          <p className="mb-10 text-hueso/80">
            Pedidos hasta el <strong>{formatearFecha(campana.ventaHasta)}</strong>.
            El pedido se confirma por WhatsApp.
          </p>
          {clave ? (
            <TiendaCliente campana={campana} claveSitio={clave} />
          ) : (
            <p className="font-bold">La tienda no está disponible por ahora. Vuelve a intentarlo en unos minutos.</p>
          )}
        </Reveal>
      </section>
    </>
  );
}
