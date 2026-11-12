import Link from "next/link";
import { HeroEscena } from "@/components/efectos/HeroEscena";
import { Reveal } from "@/components/efectos/Reveal";
import { Magnet } from "@/components/efectos/Magnet";
import { Contador } from "@/components/efectos/Contador";
import { TextoCifrado } from "@/components/efectos/TextoCifrado";
import { TituloHero } from "@/components/efectos/TituloHero";
import { SpotlightCard } from "@/components/efectos/SpotlightCard";
import { EstadoConvocatoria } from "@/components/EstadoConvocatoria";
import { Marca } from "@/components/Marca";
import { NoticiaFila } from "@/components/NoticiaFila";
import {
  ALIADOS,
  CIERRE,
  FAQ,
  HERO,
  LOGROS,
  OBJETIVOS,
  PROCESO,
  QUE_HACEMOS,
  STATS,
} from "@/content/home";
import { getAreas, getConvocatoriaAbierta, getNoticias } from "@/lib/data";

// Lee la base de datos en cada visita.
export const dynamic = "force-dynamic";

const dos = (n: number) => String(n).padStart(2, "0");

function Flecha() {
  return (
    <span className="flecha" aria-hidden="true">
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M2 8h11M9 4l4 4-4 4" />
      </svg>
    </span>
  );
}

export default async function Inicio() {
  const [areas, noticias, convocatoria] = await Promise.all([
    getAreas(),
    getNoticias(undefined, 3),
    getConvocatoriaAbierta(),
  ]);
  const nombreDeArea = (slug?: string) =>
    areas.find((a) => a.slug === slug)?.nombre ?? "Empieza aquí";

  return (
    <>
      {/* ═══ Portada ═══ */}
      <section className="relative overflow-hidden">
        {/* Resplandor radial detrás del héroe — evoca el punto de contacto entre yemas */}
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          {/* halo grande difuso */}
          <div className="absolute left-1/2 top-[42%] h-[700px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-acento/[0.07] blur-[140px]" />
          {/* halo concentrado en el centro de la animación */}
          <div className="absolute left-1/2 top-[42%] h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-acento/[0.12] blur-[60px]" />
        </div>
        <div className="contenedor flex flex-col items-center pt-20 text-center md:pt-28">
          <p className="etiqueta mb-8">
            <TextoCifrado texto={HERO.lema} />
          </p>
          <TituloHero
            texto={`${HERO.titulo}.`}
            acento="la tecnología."
            className="titular max-w-[16ch] text-[clamp(2.75rem,1rem+6.2vw,7.5rem)] leading-[0.96]"
          />
        </div>
        <HeroEscena className="mx-auto mt-4 h-[17rem] w-full max-w-[1400px] sm:h-[22rem] md:h-[28rem]" />
        <div className="contenedor flex flex-col items-center pb-24 text-center md:pb-32">
          <p className="max-w-[48ch] text-lg leading-relaxed text-hueso/80">{HERO.texto}</p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Magnet>
              <Link href="/postular" className="boton boton-primario">
                Postular al capítulo
              </Link>
            </Magnet>
            <Magnet>
              <Link href="#areas" className="boton boton-borde">
                Conocer las áreas
              </Link>
            </Magnet>
          </div>
          <EstadoConvocatoria
            convocatoria={convocatoria}
            className="mt-6 max-w-[52ch] text-sm text-humo"
          />
          <dl className="mt-16 grid w-full max-w-2xl grid-cols-3 border-y border-linea">
            {STATS.map((e) => (
              <div key={e.etiqueta} className="border-l border-linea py-7 first:border-l-0">
                <dd className="serif text-4xl sm:text-5xl">
                  <Contador valor={e.valor} />
                </dd>
                <dt className="etiqueta mt-3">{e.etiqueta}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="barra-neon" aria-hidden="true" />

      {/* ═══ Qué hacemos ═══ */}
      <section className="py-24 md:py-32">
        <div className="contenedor">
          <Reveal>
            <Marca n={1} texto="Qué hacemos" />
            <h2 className="titulo mt-8 max-w-[18ch]">{QUE_HACEMOS.titulo}</h2>
          </Reveal>
          <Reveal como="ul" hijos className="mt-16 grid gap-px border border-linea bg-linea sm:grid-cols-2 lg:grid-cols-4">
            {QUE_HACEMOS.items.map((item, i) => (
              <SpotlightCard
                key={item.nombre}
                como="li"
                className="group !border-0 p-8 transition-all duration-300"
              >
                <span className="etiqueta" aria-hidden="true">
                  {dos(i + 1)}
                </span>
                <h3 className="serif mt-14 text-[1.75rem] leading-[1.1] transition-colors duration-300 group-hover:text-acento">{item.nombre}</h3>
                <p className="mt-3 text-hueso/70">{item.texto}</p>
              </SpotlightCard>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ═══ Qué quieres lograr ═══ */}
      {OBJETIVOS.length > 0 && (
        <section className="border-t border-linea py-24 md:py-32">
          <div className="contenedor">
            <h2 className="titulo">¿Qué quieres lograr?</h2>
            <p className="mt-4 max-w-[52ch] text-hueso/70">
              Elige lo que más te interesa y te llevamos al área donde puedes hacerlo.
            </p>
            <ul className="mt-10 border-t border-linea">
              {OBJETIVOS.map((o) => (
                <li key={o.texto}>
                  <Link
                    href={o.area ? `/postular?area=${o.area}` : "/postular"}
                    className="group -mx-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-linea px-3 py-5 transition-all duration-300 hover:bg-hielo"
                  >
                    <span className="serif text-2xl transition-all duration-300 group-hover:translate-x-1 group-hover:text-acento md:text-3xl">
                      {o.texto}
                    </span>
                    <span className="etiqueta transition-colors duration-200 group-hover:text-tiza">
                      {nombreDeArea(o.area)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ═══ Áreas ═══ */}
      <section id="areas" className="scroll-mt-20 border-t border-linea py-24 md:py-32">
        <div className="contenedor">
          <Reveal>
            <Marca n={2} texto="Áreas" />
            <h2 className="titulo mt-8 max-w-[14ch]">
              Las áreas del <span className="acento">capítulo</span>
            </h2>
          </Reveal>
          <Reveal como="div" hijos className="mt-16 grid gap-4 md:grid-cols-3">
            {areas.map((area, i) => (
              <SpotlightCard
                key={area.id}
                como="article"
                className="group flex flex-col p-8 md:p-10"
              >
                <div className="flex items-center justify-between">
                  <span className="etiqueta">{`Área ${dos(i + 1)}`}</span>
                  <span className="etiqueta" aria-hidden="true">{`B ${dos(i + 1)}`}</span>
                </div>
                <h3 className="serif mt-10 text-[2rem] leading-[1.08] transition-colors duration-300 group-hover:text-acento">{area.nombre}</h3>
                <p className="mt-4 flex-1 text-hueso/70">{area.descripcion}</p>
                <Link
                  href={`/postular?area=${area.slug}`}
                  className="panel-codigo mt-10 flex items-center justify-between gap-3"
                >
                  <span>
                    <span className="tk">$</span> postular --area {area.slug.slice(0, 18)}
                  </span>
                  <Flecha />
                </Link>
              </SpotlightCard>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ═══ Logros y aliados ═══ */}
      <section id="logros" className="scroll-mt-20 border-t border-linea py-24 md:py-32">
        <div className="contenedor">
          <Reveal>
            <Marca n={3} texto="Trayectoria" />
            <h2 className="titulo mt-8">Logros y aliados</h2>
          </Reveal>
          <Reveal como="div" retraso={0.1} className="mt-16 grid gap-12 md:grid-cols-12">
            <div className="md:col-span-5">
              <h3 className="etiqueta">Reconocimientos</h3>
              <ul className="mt-5 space-y-4">
                {LOGROS.map((l) => (
                  <SpotlightCard key={l.titulo} como="li" className="group p-7">
                    <p className="serif text-[1.625rem] leading-[1.15] transition-colors duration-300 group-hover:text-acento">{l.titulo}</p>
                    <p className="etiqueta mt-5 transition-colors duration-200 group-hover:text-tiza">{`${l.otorgadoPor} · ${l.anio}`}</p>
                  </SpotlightCard>
                ))}
              </ul>
            </div>
            <div className="md:col-span-7">
              <h3 className="etiqueta">Aliados</h3>
              <ul className="mt-5 grid gap-px border border-linea bg-linea sm:grid-cols-2">
                {ALIADOS.map((a) => (
                  <SpotlightCard
                    key={a.nombre}
                    como="li"
                    className="group flex items-center gap-4 !border-0 p-5 transition-colors sm:[&:last-child:nth-child(odd)]:col-span-2"
                  >
                    {a.logo && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={a.logo} alt="" loading="lazy" className="h-10 w-auto max-w-24 object-contain transition-transform duration-300 group-hover:scale-105" />
                    )}
                    <span>
                      <span className="block text-lg font-medium text-tiza transition-colors duration-200 group-hover:text-acento">{a.nombre}</span>
                      {a.detalle && <span className="block text-sm text-humo">{a.detalle}</span>}
                    </span>
                  </SpotlightCard>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══ Cómo postular ═══ */}
      <section className="border-t border-linea py-24 md:py-32">
        <div className="contenedor">
          <Reveal>
            <Marca n={4} texto="Proceso" />
          </Reveal>
          <div className="mt-8 grid gap-12 md:grid-cols-12">
            <div className="md:col-span-7">
              <Reveal>
                <h2 className="titulo">{PROCESO.titulo}</h2>
              </Reveal>
              <Reveal como="ol" hijos className="mt-12 border-t border-linea">
                {PROCESO.pasos.map((paso, i) => (
                  <li key={paso.nombre} className="group grid grid-cols-[4rem_1fr] gap-4 border-b border-linea py-7 transition-colors hover:bg-hielo/50">
                    <span aria-hidden="true" className="etiqueta self-start pt-2 transition-colors group-hover:text-acento">
                      {dos(i + 1)}
                    </span>
                    <div>
                      <h3 className="serif text-[1.75rem] leading-[1.1] transition-colors duration-200 group-hover:text-acento">{paso.nombre}</h3>
                      <p className="mt-2 max-w-[50ch] text-hueso/70">{paso.texto}</p>
                    </div>
                  </li>
                ))}
              </Reveal>
            </div>
            <Reveal como="div" retraso={0.15} className="self-start md:col-span-5">
              <SpotlightCard className="p-8 md:p-10">
                <p className="etiqueta">Estado de la convocatoria</p>
                <div className="panel-codigo mt-6">
                  <p>
                    <span className="tk">&gt;</span> convocatoria.estado
                  </p>
                  <p className="mt-3">
                    <span className="estado">{convocatoria ? "● abierta" : "● cerrada"}</span>
                  </p>
                  <EstadoConvocatoria convocatoria={convocatoria} className="mt-4 text-humo" />
                </div>
                <Link href="/postular" className="boton boton-primario mt-8">
                  {convocatoria ? "Postular ahora" : "Ver cómo postular"}
                </Link>
              </SpotlightCard>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ═══ Noticias ═══ */}
      <section className="border-t border-linea py-24 md:py-32">
        <div className="contenedor">
          <Reveal>
            <Marca n={5} texto="Noticias" />
            <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
              <h2 className="titulo">Noticias del capítulo</h2>
              <Link href="/noticias" className="boton boton-borde">
                Ver todas
                <Flecha />
              </Link>
            </div>
          </Reveal>
          {noticias.length > 0 ? (
            <Reveal como="ul" hijos className="mt-12 border-t border-linea">
              {noticias.map((n) => (
                <NoticiaFila key={n.id} noticia={n} />
              ))}
            </Reveal>
          ) : (
            <p className="mt-8 text-humo">Todavía no hay noticias publicadas.</p>
          )}
        </div>
      </section>

      {/* ═══ Preguntas frecuentes ═══ */}
      <section id="preguntas" className="scroll-mt-20 border-t border-linea py-24 md:py-32">
        <div className="contenedor">
          <Reveal>
            <Marca n={6} texto="FAQ" />
          </Reveal>
          <div className="mt-8 grid gap-10 md:grid-cols-12">
            <Reveal como="div" className="md:col-span-4">
              <h2 className="titulo">Preguntas frecuentes</h2>
            </Reveal>
            <Reveal como="div" hijos retraso={0.1} className="border-t border-linea md:col-span-8">
              {FAQ.map((f) => (
                <details key={f.pregunta} className="group border-b border-linea">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-6 [&::-webkit-details-marker]:hidden">
                    <span className="serif text-2xl leading-[1.15]">{f.pregunta}</span>
                    <span
                      aria-hidden="true"
                      className="flex-none text-3xl leading-none text-acento transition-transform duration-300 group-open:rotate-45 motion-reduce:transition-none"
                    >
                      +
                    </span>
                  </summary>
                  <p className="max-w-[62ch] pb-6 text-hueso/70">{f.respuesta}</p>
                </details>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      {/* ═══ Cierre ═══ */}
      <section className="relative border-t border-linea py-28 text-center md:py-40">
        {/* Glow sutil detrás del CTA de cierre */}
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="absolute left-1/2 top-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-acento/[0.04] blur-[100px]" />
        </div>
        <div className="contenedor flex flex-col items-center">
          <Reveal className="flex flex-col items-center">
            <h2 className="titular max-w-[16ch] text-[clamp(2.5rem,1rem+5.5vw,6.5rem)]">
              {CIERRE.titulo.replace(/\s+\S+\s+\S+$/, "")}{" "}
              <span className="acento">{CIERRE.titulo.match(/\S+\s+\S+$/)?.[0]}.</span>
            </h2>
            <p className="mt-8 max-w-[46ch] text-lg text-hueso/70">{CIERRE.texto}</p>
            <Magnet>
              <Link href="/postular" className="boton boton-primario mt-10">
                Postular al capítulo
              </Link>
            </Magnet>
          </Reveal>
        </div>
      </section>
    </>
  );
}
