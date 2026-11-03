import type { Metadata } from "next";
import Link from "next/link";
import { Aviso } from "@/components/admin/Aviso";
import { requerirAdmin } from "@/lib/admin";
import { listarAreasAdmin, listarConvocatorias, listarPostulaciones } from "@/lib/admin-data";
import { formatearFecha } from "@/lib/format";
import { ESTADOS_POSTULACION, esEstadoPostulacion, type EstadoPostulacion } from "@/lib/types";

export const metadata: Metadata = { title: "Postulaciones" };

export default async function Postulaciones({
  searchParams,
}: {
  searchParams: Promise<{ convocatoria?: string; area?: string; estado?: string; aviso?: string; error?: string }>;
}) {
  await requerirAdmin("POSTULACIONES");
  const q = await searchParams;
  const estado = esEstadoPostulacion(q.estado) ? q.estado : undefined;
  const [lista, convocatorias, areas] = await Promise.all([
    listarPostulaciones({ convocatoriaId: q.convocatoria, areaId: q.area, estado }),
    listarConvocatorias(),
    listarAreasAdmin(),
  ]);

  return (
    <>
      <Aviso aviso={q.aviso} error={q.error} />
      <h1 className="titulo">Postulaciones</h1>

      <form method="get" className="campo mt-8 grid gap-4 sm:grid-cols-4 sm:items-end">
        <div>
          <label htmlFor="convocatoria">Convocatoria</label>
          <select id="convocatoria" name="convocatoria" defaultValue={q.convocatoria ?? ""}>
            <option value="">Todas</option>
            {convocatorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="area">Área</label>
          <select id="area" name="area" defaultValue={q.area ?? ""}>
            <option value="">Todas</option>
            {areas.map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="estado">Estado</label>
          <select id="estado" name="estado" defaultValue={estado ?? ""}>
            <option value="">Todos</option>
            {(Object.keys(ESTADOS_POSTULACION) as EstadoPostulacion[]).map((e) => (
              <option key={e} value={e}>{ESTADOS_POSTULACION[e]}</option>
            ))}
          </select>
        </div>
        <button className="boton boton-primario">Filtrar</button>
      </form>

      {lista.length === 0 ? (
        <p className="mt-10 text-tinta/80">No hay postulaciones con esos filtros.</p>
      ) : (
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse text-left">
            <caption className="sr-only">Postulaciones recibidas</caption>
            <thead>
              <tr className="border-b border-linea-fuerte">
                <th scope="col" className="py-2 pr-4">Fecha</th>
                <th scope="col" className="py-2 pr-4">Nombre</th>
                <th scope="col" className="py-2 pr-4">Área</th>
                <th scope="col" className="py-2 pr-4">Convocatoria</th>
                <th scope="col" className="py-2">Estado</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((p) => (
                <tr key={p.id} className="border-b border-linea">
                  <td className="py-3 pr-4 whitespace-nowrap">{formatearFecha(p.creadoEn)}</td>
                  <td className="py-3 pr-4">
                    <Link href={`/admin/postulaciones/${p.id}`} className="enlace font-bold">
                      {p.nombres} {p.apellidoPaterno} {p.apellidoMaterno}
                    </Link>
                  </td>
                  <td className="py-3 pr-4">{p.area.nombre}</td>
                  <td className="py-3 pr-4">{p.convocatoria.nombre}</td>
                  <td className="py-3 font-bold">{ESTADOS_POSTULACION[p.estado]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
