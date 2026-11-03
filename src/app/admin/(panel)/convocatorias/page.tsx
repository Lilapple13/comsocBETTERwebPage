import type { Metadata } from "next";
import { Aviso } from "@/components/admin/Aviso";
import { requerirAdmin } from "@/lib/admin";
import { listarConvocatorias } from "@/lib/admin-data";
import { formatearFecha } from "@/lib/format";
import { alternarConvocatoria, crearConvocatoria } from "./actions";

export const metadata: Metadata = { title: "Convocatorias" };

export default async function Convocatorias({
  searchParams,
}: {
  searchParams: Promise<{ aviso?: string; error?: string }>;
}) {
  await requerirAdmin("POSTULACIONES");
  const { aviso, error } = await searchParams;
  const lista = await listarConvocatorias();
  const ahora = new Date();

  return (
    <>
      <Aviso aviso={aviso} error={error} />
      <h1 className="titulo">Convocatorias</h1>
      <p className="mt-4 max-w-[62ch] text-tinta/80">
        El formulario de postulación aparece en el sitio cuando una convocatoria
        está activa y la fecha de hoy está entre su apertura y su cierre.
      </p>

      <div className="mt-10 grid gap-12 md:grid-cols-2">
        <div>
          <h2 className="nombre text-2xl">Todas</h2>
          {lista.length === 0 ? (
            <p className="mt-3 text-tinta/80">Todavía no hay convocatorias.</p>
          ) : (
            <ul className="mt-3 border-t border-linea-fuerte">
              {lista.map((c) => {
                const abierta = c.activa && c.abreEn <= ahora && c.cierraEn >= ahora;
                return (
                  <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-linea py-4">
                    <div>
                      <p className="font-bold">{c.nombre}</p>
                      <p className="text-sm text-tinta/80">
                        {formatearFecha(c.abreEn)} – {formatearFecha(c.cierraEn)} · {c._count.postulaciones} postulaciones
                      </p>
                      <p className="text-sm font-bold">
                        {abierta ? "Abierta ahora" : c.activa ? "Activa, fuera de fechas" : "Inactiva"}
                      </p>
                    </div>
                    <form action={alternarConvocatoria.bind(null, c.id)}>
                      <button className="boton boton-borde">{c.activa ? "Desactivar" : "Activar"}</button>
                    </form>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div>
          <h2 className="nombre text-2xl">Nueva convocatoria</h2>
          <form action={crearConvocatoria} className="campo mt-3 grid gap-4">
            <div>
              <label htmlFor="nombre">Nombre</label>
              <input id="nombre" name="nombre" required maxLength={80} placeholder="Convocatoria 2027-1" />
            </div>
            <div>
              <label htmlFor="slug">Identificador (opcional)</label>
              <p className="ayuda">Se genera del nombre si lo dejas vacío.</p>
              <input id="slug" name="slug" maxLength={40} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="abreEn">Abre</label>
                <input id="abreEn" name="abreEn" type="date" required />
              </div>
              <div>
                <label htmlFor="cierraEn">Cierra (incluye ese día)</label>
                <input id="cierraEn" name="cierraEn" type="date" required />
              </div>
            </div>
            <label className="flex items-center gap-3 font-normal">
              <input type="checkbox" name="activa" defaultChecked className="size-5" />
              Activa
            </label>
            <button className="boton boton-primario self-start">Crear convocatoria</button>
          </form>
        </div>
      </div>
    </>
  );
}
