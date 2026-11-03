export function PageHeader({
  titulo,
  texto,
}: {
  titulo: string;
  texto?: string;
}) {
  return (
    <section className="relative border-b border-linea">
      {/* Glow sutil detrás del título */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute left-1/4 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-acento/[0.03] blur-[100px]" />
      </div>
      <div className="contenedor relative py-16 md:py-24">
        <p className="etiqueta mb-6">IEEE ComSoc PUCP</p>
        <h1 className="titular text-[clamp(2.5rem,1rem+5vw,6rem)]">
          {titulo}
        </h1>
        {texto && (
          <p className="mt-6 max-w-[52ch] text-xl text-hueso/80">{texto}</p>
        )}
      </div>
    </section>
  );
}
