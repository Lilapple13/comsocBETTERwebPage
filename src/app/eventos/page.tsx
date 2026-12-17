import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Reveal } from "@/components/efectos/Reveal";
import { getEventos } from "@/lib/data";
import { formatearHora, formatearRango, isoFecha, tieneHora } from "@/lib/format";
import { AUDIENCIAS, MODALIDADES, TIPOS_EVENTO, type Evento } from "@/lib/types";

export const metadata: Metadata = {
  title: "Eventos",
  description: "Ponencias, talleres, competencias y visitas técnicas del capítulo.",
};

export const dynamic = "force-dynamic";

function EventoFila({ evento, terminado }: { evento: Evento; terminado: boolean }) {
  const etiquetas = [
    TIPOS_EVENTO[evento.tipo],
    evento.modalidad ? MODALIDADES[evento.modalidad] : null,
    evento.audiencia ? AUDIENCIAS[evento.audiencia] : null,
  ].filter(Boolean);
  const fecha = evento.fechaTexto
    ? `${evento.fechaTexto} de ${formatearRango(evento.inicio).slice(-4)}`
    : formatearRango(evento.inicio, evento.fin);
  const conHora = !evento.fechaTexto && tieneHora(evento.inicio);

  return (
    <li className="group grid gap-4 border-b border-linea py-5 sm:py-6 transition-all duration-300 hover:bg-hielo/50 grid-cols-1 sm:grid-cols-12 sm:gap-6">
      <div className="text-sm text-humo sm:col-span-3 sm:pt-1">
        <time dateTime={isoFecha(evento.inicio)} className="block font-bold text-tiza transition-colors duration-300 group-hover:text-acento">
          {fecha}
        </time>
        {conHora && (
          <span className="block mt-1">
            {formatearHora(evento.inicio)}
            {evento.fin && tieneHora(evento.fin) ? ` – ${formatearHora(evento.fin)}` : ""}
          </span>
        )}
      </div>
      <div className="sm:col-span-6">
        <h3 className="nombre text-xl sm:text-2xl transition-colors duration-300 group-hover:text-acento">{evento.titulo}</h3>
        <p className="mt-1 text-sm font-bold">
          {etiquetas.join(" · ")}
          {evento.lugar ? ` · ${evento.lugar}` : ""}
        </p>
        <p className="mt-2 max-w-[62ch] text-hueso/80">{evento.descripcion}</p>
        {terminado ? (
          <p className="mt-4 inline-block border border-linea px-3 py-1 text-sm font-bold text-humo">
            Evento terminado
          </p>
        ) : (
          evento.enlaceExterno && (
            <a
              href={evento.enlaceExterno}
              className="enlace mt-3 inline-block font-bold"
              rel="noopener noreferrer"
              target="_blank"
            >
              Más información
            </a>
          )
        )}
      </div>
      {evento.imagenUrl && (
        <div className="sm:col-span-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={evento.imagenUrl}
            alt={`Imagen del evento ${evento.titulo}`}
            loading="lazy"
            className="aspect-[16/10] w-full max-w-sm border border-linea-fuerte object-cover transition-all duration-300 group-hover:border-acento/40 sm:max-w-none"
          />
        </div>
      )}
    </li>
  );
}

export default async function Eventos() {
  const { proximos, pasados } = await getEventos();
  const vacio = proximos.length === 0 && pasados.length === 0;

  return (
    <>
      <PageHeader
        titulo="Eventos que conectan"
        texto="Ponencias, talleres, competencias y visitas técnicas para aprender y conectar con la comunidad."
      />
      <section className="py-16 md:py-24">
        <div className="contenedor">
          {vacio ? (
            <Reveal className="max-w-[56ch]">
              <h2 className="titulo">Estamos armando la agenda</h2>
              <p className="mt-4 text-xl text-hueso/80">
                Todavía no hay eventos publicados. Cuando tengamos fechas, las
                verás aquí.
              </p>
              <Link href="/noticias" className="boton boton-primario mt-6">
                Leer las noticias
              </Link>
            </Reveal>
          ) : (
            <div className="space-y-14">
              <div>
                <Reveal>
                  <h2 className="titulo">Próximos eventos</h2>
                </Reveal>
                {proximos.length > 0 ? (
                  <Reveal como="ul" hijos className="mt-8 border-t border-linea-fuerte" retraso={0.08}>
                    {proximos.map((e) => (
                      <EventoFila key={e.id} evento={e} terminado={false} />
                    ))}
                  </Reveal>
                ) : (
                  <Reveal retraso={0.08}>
                    <p className="mt-4 text-hueso/80">
                      No hay eventos programados por ahora.
                    </p>
                  </Reveal>
                )}
              </div>
              {pasados.length > 0 && (
                <div>
                  <Reveal>
                    <h2 className="titulo">Eventos anteriores</h2>
                  </Reveal>
                  <Reveal como="ul" hijos className="mt-8 border-t border-linea-fuerte" retraso={0.08}>
                    {pasados.map((e) => (
                      <EventoFila key={e.id} evento={e} terminado />
                    ))}
                  </Reveal>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
