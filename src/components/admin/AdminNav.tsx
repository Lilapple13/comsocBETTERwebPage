import Link from "next/link";
import { signOut } from "@/auth";
import type { AdminActual, Permiso } from "@/lib/admin";

const ENLACES: { href: string; nombre: string; permiso?: Permiso; titular?: boolean }[] = [
  { href: "/admin", nombre: "Resumen" },
  { href: "/admin/postulaciones", nombre: "Postulaciones", permiso: "POSTULACIONES" },
  { href: "/admin/convocatorias", nombre: "Convocatorias", permiso: "POSTULACIONES" },
  { href: "/admin/areas", nombre: "Áreas", permiso: "POSTULACIONES" },
  { href: "/admin/noticias", nombre: "Noticias", permiso: "CONTENIDO" },
  { href: "/admin/eventos", nombre: "Eventos", permiso: "CONTENIDO" },
  { href: "/admin/pedidos", nombre: "Pedidos", permiso: "TIENDA" },
  { href: "/admin/campanas", nombre: "Campañas", permiso: "TIENDA" },
  { href: "/admin/productos", nombre: "Productos", permiso: "TIENDA" },
  { href: "/admin/equipo", nombre: "Equipo", titular: true },
];

export function AdminNav({ admin }: { admin: AdminActual }) {
  const visibles = ENLACES.filter(
    (e) => (!e.permiso || admin.permisos.includes(e.permiso)) && (!e.titular || admin.titular),
  );
  return (
    <div className="border-b border-linea-fuerte bg-hielo">
      <div className="contenedor flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
        <nav aria-label="Panel">
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {visibles.map((e) => (
              <li key={e.href}>
                <Link href={e.href} className="font-bold decoration-2 underline-offset-4 hover:underline">
                  {e.nombre}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
          className="flex items-center gap-3 text-sm"
        >
          <span className="break-all text-tinta/80">{admin.correo}</span>
          <button className="enlace font-bold">Salir</button>
        </form>
      </div>
    </div>
  );
}
