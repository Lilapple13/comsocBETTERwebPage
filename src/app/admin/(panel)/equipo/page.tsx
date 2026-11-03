import type { Metadata } from "next";
import { Aviso } from "@/components/admin/Aviso";
import { NOMBRE_PERMISO, PERMISOS, requerirTitular } from "@/lib/admin";
import { listarAdmins } from "@/lib/admin-data";
import { actualizarAdmin, agregarAdmin, alternarAdmin } from "./actions";

export const metadata: Metadata = { title: "Equipo" };

function Permisos({ marcados = [] as string[] }) {
  return (
    <fieldset className="grid gap-2">
      <legend className="font-bold">Permisos</legend>
      {PERMISOS.map((p) => (
        <label key={p} className="flex items-center gap-3 font-normal">
          <input type="checkbox" name="permisos" value={p} defaultChecked={marcados.includes(p)} className="size-5" />
          {NOMBRE_PERMISO[p]}
        </label>
      ))}
    </fieldset>
  );
}

export default async function Equipo({
  searchParams,
}: {
  searchParams: Promise<{ aviso?: string; error?: string }>;
}) {
  const titular = await requerirTitular();
  const { aviso, error } = await searchParams;
  const admins = await listarAdmins();

  return (
    <>
      <Aviso aviso={aviso} error={error} />
      <h1 className="titulo">Equipo</h1>
      <p className="mt-4 max-w-[62ch] text-tinta/80">
        Tú ({titular.correo}) eres el titular y tienes todos los permisos. Aquí
        das acceso al panel a otras personas con su correo de Google. Mantén la
        lista lo más corta posible.
      </p>

      <div className="mt-10 grid gap-12 md:grid-cols-2">
        <div>
          <h2 className="nombre text-2xl">Personas con acceso</h2>
          {admins.length === 0 ? (
            <p className="mt-3 text-tinta/80">Todavía no hay otras personas.</p>
          ) : (
            <ul className="mt-3 border-t border-linea-fuerte">
              {admins.map((a) => (
                <li key={a.id} className="border-b border-linea py-4">
                  <p className="font-bold">{a.nombre} {!a.activo && "(sin acceso)"}</p>
                  <p className="break-all text-sm text-tinta/80">{a.correo}</p>
                  <form action={actualizarAdmin.bind(null, a.id)} className="campo mt-3 grid gap-3">
                    <Permisos marcados={a.permisos} />
                    <button className="boton boton-borde self-start">Guardar permisos</button>
                  </form>
                  <form action={alternarAdmin.bind(null, a.id)} className="mt-3">
                    <button className="enlace font-bold">{a.activo ? "Quitar acceso" : "Devolver acceso"}</button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h2 className="nombre text-2xl">Dar acceso</h2>
          <form action={agregarAdmin} className="campo mt-3 grid gap-4">
            <div>
              <label htmlFor="nombre">Nombre</label>
              <input id="nombre" name="nombre" required maxLength={80} />
            </div>
            <div>
              <label htmlFor="correo">Correo de Google</label>
              <input id="correo" name="correo" type="email" required />
            </div>
            <Permisos />
            <button className="boton boton-primario self-start">Dar acceso</button>
          </form>
        </div>
      </div>
    </>
  );
}
