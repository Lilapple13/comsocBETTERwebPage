import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Aviso } from "@/components/admin/Aviso";
import { requerirAdmin } from "@/lib/admin";
import { getPostulacion } from "@/lib/admin-data";
import { formatearFecha, formatearHora } from "@/lib/format";
import { haciaLima } from "@/lib/lima";
import { ESTADOS_POSTULACION, type EstadoPostulacion } from "@/lib/types";
import { cambiarEstado, guardarNotas } from "./actions";

export const metadata: Metadata = { title: "Postulación" };

function Dato({ etiqueta, valor }: { etiqueta: string; valor: React.ReactNode }) {
  return (
    <div className="border-b border-linea py-3">
      <dt className="text-sm font-bold">{etiqueta}</dt>
      <dd className="mt-0.5 break-words">{valor || "—"}</dd>
    </div>
  );
}

export default async function DetallePostulacion({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ aviso?: string; error?: string }>;
}) {
  await requerirAdmin("POSTULACIONES");
  const [{ id }, { aviso, error }] = await Promise.all([params, searchParams]);
  const p = await getPostulacion(id);
  if (!p) notFound();

  return (
    <>
      <Link href="/admin/postulaciones" className="enlace font-bold">← Postulaciones</Link>
      <h1 className="titulo mt-4">{p.nombres} {p.apellidoPaterno} {p.apellidoMaterno}</h1>
      <p className="mt-2 text-tinta/80">
        {p.area.nombre} · {p.convocatoria.nombre} · <strong>{ESTADOS_POSTULACION[p.estado]}</strong>
      </p>
      <div className="mt-6"><Aviso aviso={aviso} error={error} /></div>

      <div className="mt-6 grid gap-12 md:grid-cols-2">
        <div>
          <h2 className="nombre text-2xl">Datos</h2>
          <dl className="mt-3 border-t border-linea-fuerte">
            <Dato etiqueta="Correo" valor={<a className="enlace" href={`mailto:${p.correo}`}>{p.correo}</a>} />
            <Dato etiqueta="Teléfono" valor={p.telefono} />
            <Dato etiqueta="Universidad" valor={p.universidad} />
            <Dato etiqueta="Carrera" valor={p.carrera} />
            <Dato etiqueta="Ciclo" valor={p.ciclo} />
            <Dato etiqueta="Código de alumno" valor={p.codigoAlumno} />
            <Dato etiqueta="Recibida" valor={`${formatearFecha(p.creadoEn)}, ${formatearHora(p.creadoEn)}`} />
            <Dato etiqueta="Entrevista" valor={p.entrevistaEn ? `${formatearFecha(p.entrevistaEn)}, ${formatearHora(p.entrevistaEn)}` : null} />
            <Dato etiqueta="Última notificación" valor={p.notificadoEn ? formatearFecha(p.notificadoEn) : null} />
          </dl>
          <h3 className="nombre mt-8 text-xl">Motivación</h3>
          <p className="mt-2 max-w-[62ch] whitespace-pre-wrap">{p.motivacion}</p>
        </div>

        <div>
          <h2 className="nombre text-2xl">Cambiar estado</h2>
          <form action={cambiarEstado.bind(null, p.id)} className="campo mt-3 grid gap-4">
            <div>
              <label htmlFor="estado">Nuevo estado</label>
              <select id="estado" name="estado" defaultValue={p.estado}>
                {(Object.keys(ESTADOS_POSTULACION) as EstadoPostulacion[]).map((e) => (
                  <option key={e} value={e}>{ESTADOS_POSTULACION[e]}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="entrevistaEn">Fecha y hora de la entrevista (hora de Lima)</label>
              <p className="ayuda">Obligatoria solo si el estado es Entrevista.</p>
              <input id="entrevistaEn" name="entrevistaEn" type="datetime-local" defaultValue={haciaLima(p.entrevistaEn)} />
            </div>
            <div>
              <label htmlFor="nota">Nota interna del cambio (opcional)</label>
              <input id="nota" name="nota" maxLength={500} />
            </div>
            <div>
              <label htmlFor="mensaje">Mensaje para la persona (opcional)</label>
              <p className="ayuda">Se agrega al correo si marcas &quot;Avisar por correo&quot;.</p>
              <textarea id="mensaje" name="mensaje" rows={3} maxLength={1000} />
            </div>
            <label className="flex items-center gap-3 font-normal">
              <input type="checkbox" name="avisar" className="size-5" />
              Avisar por correo (solo para Entrevista, Aceptada o Declinada)
            </label>
            <button className="boton boton-primario self-start">Guardar cambio</button>
          </form>

          <h2 className="nombre mt-12 text-2xl">Notas internas</h2>
          <form action={guardarNotas.bind(null, p.id)} className="campo mt-3 grid gap-3">
            <label htmlFor="notasInternas" className="sr-only">Notas internas</label>
            <textarea id="notasInternas" name="notasInternas" rows={4} maxLength={2000} defaultValue={p.notasInternas ?? ""} />
            <button className="boton boton-borde self-start">Guardar notas</button>
          </form>

          <h2 className="nombre mt-12 text-2xl">Historial</h2>
          {p.historial.length === 0 ? (
            <p className="mt-3 text-tinta/80">Sin cambios todavía.</p>
          ) : (
            <ul className="mt-3 border-t border-linea-fuerte">
              {p.historial.map((h) => (
                <li key={h.id} className="border-b border-linea py-3">
                  <p className="font-bold">
                    {h.estadoAnterior ? `${ESTADOS_POSTULACION[h.estadoAnterior]} → ` : ""}
                    {ESTADOS_POSTULACION[h.estadoNuevo]}
                  </p>
                  <p className="text-sm text-tinta/80">
                    {formatearFecha(h.creadoEn)}, {formatearHora(h.creadoEn)} · {h.adminCorreo}
                  </p>
                  {h.nota && <p className="mt-1">{h.nota}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
