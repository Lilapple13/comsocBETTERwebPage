// Quién es administrador y qué puede hacer.
//  - El titular (variable TITULAR_EMAIL) siempre entra y tiene todos los permisos.
//  - Los demás se dan de alta en la tabla Admin con permisos concretos.
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export const PERMISOS = ["POSTULACIONES", "CONTENIDO", "TIENDA"] as const;
export type Permiso = (typeof PERMISOS)[number];

export const NOMBRE_PERMISO: Record<Permiso, string> = {
  POSTULACIONES: "Postulaciones y convocatorias",
  CONTENIDO: "Noticias y eventos",
  TIENDA: "Tienda",
};

export interface AdminActual {
  correo: string;
  nombre: string;
  titular: boolean;
  permisos: Permiso[];
}

async function db() {
  const { prisma } = await import("./prisma");
  return prisma;
}

export function normalizarCorreo(correo: string): string {
  return correo.trim().toLowerCase();
}

export async function buscarAdmin(correo: string): Promise<AdminActual | null> {
  const c = normalizarCorreo(correo);
  const titular = process.env.TITULAR_EMAIL
    ? normalizarCorreo(process.env.TITULAR_EMAIL)
    : null;
  if (titular && c === titular) {
    return { correo: c, nombre: "Titular", titular: true, permisos: [...PERMISOS] };
  }
  if (!process.env.DATABASE_URL) return null;
  const admin = await (await db()).admin.findUnique({ where: { correo: c } });
  if (!admin || !admin.activo) return null;
  return {
    correo: admin.correo,
    nombre: admin.nombre,
    titular: false,
    permisos: admin.permisos as Permiso[],
  };
}

// Exige una sesión válida y, si se indica, un permiso. Se usa al inicio de
// cada página del panel y de cada acción: nunca confiar solo en el menú.
export async function requerirAdmin(permiso?: Permiso): Promise<AdminActual> {
  const sesion = await auth();
  const correo = sesion?.user?.email;
  if (!correo) redirect("/admin/ingresar");
  const admin = await buscarAdmin(correo);
  if (!admin) redirect("/admin/ingresar?error=AccessDenied");
  if (permiso && !admin.permisos.includes(permiso)) redirect("/admin?aviso=sin-permiso");
  return admin;
}

export async function requerirTitular(): Promise<AdminActual> {
  const admin = await requerirAdmin();
  if (!admin.titular) redirect("/admin?aviso=sin-permiso");
  return admin;
}
