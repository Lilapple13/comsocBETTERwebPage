import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { EstadoConvocatoria } from "@/components/EstadoConvocatoria";
import { FormularioPostulacion } from "@/components/FormularioPostulacion";
import { PROCESO } from "@/content/home";
import { getAreas, getConvocatoriaAbierta } from "@/lib/data";
import { claveSitio } from "@/lib/turnstile";
import { Reveal } from "@/components/efectos/Reveal";

export const metadata: Metadata = {
  title: "Postular",
  description: "Cómo postular al capítulo y cuándo abre la convocatoria.",
};

export const dynamic = "force-dynamic";

export default async function Postular({
  searchParams,
}: {
  searchParams: Promise<{ area?: string }>;
}) {
  const { area: slug } = await searchParams;
  const [areas, convocatoria] = await Promise.all([
    getAreas(),
    getConvocatoriaAbierta(),
  ]);
  const elegida = areas.find((a) => a.slug === slug);
  const clave = claveSitio();

  return (
    <>
      <Reveal>
        <PageHeader
          titulo="Postular al capítulo"
          texto="Elige un área, completa el formulario y, si tu postulación avanza, coordinamos una entrevista."
        />
      </Reveal>
      <section className="py-16 md:py-24">
        <div className="contenedor grid gap-12 md:grid-cols-12">
          <div className="md:col-span-7">
            <h2 className="titulo">{PROCESO.titulo}</h2>
            <ol className="mt-10 space-y-8">
              {PROCESO.pasos.map((paso, i) => (
                <li key={paso.nombre} className="grid grid-cols-[3.5rem_1fr] gap-4">
                  <span aria-hidden="true" className="nombre text-5xl text-ultramar">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="nombre text-xl">{paso.nombre}</h3>
                    <p className="mt-1 max-w-[50ch] text-hueso/80">{paso.texto}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <aside className="tarjeta self-start p-6 md:col-span-5 md:p-8">
            <h2 className="nombre text-xl">Estado de la convocatoria</h2>
            <EstadoConvocatoria convocatoria={convocatoria} className="mt-3" />

            {elegida && (
              <p className="mt-5">
                Área elegida: <strong>{elegida.nombre}</strong>.{" "}
                <Link href="/postular" className="enlace font-bold">
                  Cambiar
                </Link>
              </p>
            )}

            {!convocatoria && (
              <p className="mt-5 text-hueso/80">
                Cuando abramos la siguiente convocatoria, el formulario
                aparecerá en esta página.
              </p>
            )}

            <h3 className="nombre mt-8 text-lg">Áreas</h3>
            <ul className="mt-2 space-y-1">
              {areas.map((a) => (
                <li key={a.id}>
                  <Link
                    href={`/postular?area=${a.slug}#formulario`}
                    className="enlace"
                    aria-current={a.slug === slug ? "true" : undefined}
                  >
                    {a.nombre}
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>
      {convocatoria && (
        <Reveal><section id="formulario" className="scroll-mt-4 border-t border-linea-fuerte bg-hielo py-16 md:py-24">
          <div className="contenedor grid gap-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <h2 className="titulo">Formulario</h2>
              <p className="mt-4 text-hueso/80">{convocatoria.nombre}</p>
            </div>
            <div className="md:col-span-8">
              {clave ? (
                <FormularioPostulacion
                  areas={areas.map((a) => ({ slug: a.slug, nombre: a.nombre }))}
                  areaInicial={elegida?.slug}
                  convocatoria={convocatoria.nombre}
                  claveSitio={clave}
                />
              ) : (
                <p className="font-bold">
                  El formulario no está disponible por ahora. Vuelve a
                  intentarlo en unos minutos.
                </p>
              )}
            </div>
          </div>
        </section></Reveal>
      )}
    </>
  );
}
