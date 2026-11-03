import Link from "next/link";
import { Aviso } from "@/components/admin/Aviso";
import { requerirAdmin } from "@/lib/admin";
import { resumenPanel } from "@/lib/admin-data";
import { formatearFecha } from "@/lib/format";
import { ESTADOS_POSTULACION, type EstadoPostulacion } from "@/lib/types";

export default async function Resumen({
  searchParams,
}: {
  searchParams: Promise<{ aviso?: string; error?: string }>;
}) {
  const [{ aviso, error }, admin] = await Promise.all([searchParams, requerirAdmin()]);
  const veTodo = admin.permisos.includes("POSTULACIONES");
  const datos = veTodo ? await resumenPanel() : null;

  return (
    <>
      <Aviso aviso={aviso} error={error} />
      <h1 className="titulo">Resumen</h1>
      {datos ? (
        <>
          <p className="mt-4 max-w-[60ch] text-tinta/80">
            {datos.abierta
              ? `${datos.abierta.nombre} está abierta hasta el ${formatearFecha(datos.abierta.cierraEn)}.`
              : "No hay una convocatoria abierta. Créala o actívala en Convocatorias."}
          </p>
          <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-5">
            {(Object.keys(ESTADOS_POSTULACION) as EstadoPostulacion[]).map((e) => (
              <div key={e} className="border border-linea-fuerte p-4">
                <dt className="text-sm font-bold">{ESTADOS_POSTULACION[e]}</dt>
                <dd className="nombre mt-1 text-3xl">{datos.conteo[e] ?? 0}</dd>
              </div>
            ))}
          </dl>
          <h2 className="nombre mt-12 text-2xl">Últimas postulaciones</h2>
          {datos.recientes.length === 0 ? (
            <p className="mt-3 text-tinta/80">Todavía no hay postulaciones.</p>
          ) : (
            <ul className="mt-3 border-t border-linea-fuerte">
              {datos.recientes.map((p) => (
                <li key={p.id} className="border-b border-linea">
                  <Link href={`/admin/postulaciones/${p.id}`} className="flex flex-wrap justify-between gap-2 py-3 hover:bg-hielo">
                    <span className="font-bold">{p.nombres} {p.apellidoPaterno}</span>
                    <span className="text-tinta/80">{p.area.nombre} · {formatearFecha(p.creadoEn)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <p className="mt-4 text-tinta/80">Elige una sección en el menú.</p>
      )}
    </>
  );
}
