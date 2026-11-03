"use server";

import { z } from "zod";
import { normalizarCorreo, PERMISOS, requerirTitular } from "@/lib/admin";
import { volver } from "@/lib/volver";

const RUTA = "/admin/equipo";

const esquema = z.object({
  correo: z.email("Escribe un correo válido."),
  nombre: z.string().trim().min(1, "Escribe el nombre.").max(80),
});

function permisosDe(formData: FormData) {
  return PERMISOS.filter((p) => formData.getAll("permisos").includes(p));
}

export async function agregarAdmin(formData: FormData) {
  const titular = await requerirTitular();
  const analisis = esquema.safeParse(Object.fromEntries(formData.entries()));
  if (!analisis.success) {
    volver(RUTA, { error: analisis.error.issues[0]?.message ?? "Revisa los datos." });
  }
  const correo = normalizarCorreo(analisis.data!.correo);
  if (correo === normalizarCorreo(process.env.TITULAR_EMAIL ?? "")) {
    volver(RUTA, { error: "Ese correo es el del titular, que ya tiene todos los permisos." });
  }
  const permisos = permisosDe(formData);
  if (permisos.length === 0) volver(RUTA, { error: "Elige al menos un permiso." });

  const { prisma } = await import("@/lib/prisma");
  await prisma.admin.upsert({
    where: { correo },
    update: { nombre: analisis.data!.nombre, permisos, activo: true },
    create: { correo, nombre: analisis.data!.nombre, permisos },
  });
  console.log(`[equipo] ${titular.correo} dio de alta a ${correo}`);
  volver(RUTA, { aviso: "guardado" });
}

export async function actualizarAdmin(id: string, formData: FormData) {
  await requerirTitular();
  const permisos = permisosDe(formData);
  if (permisos.length === 0) volver(RUTA, { error: "Elige al menos un permiso." });
  const { prisma } = await import("@/lib/prisma");
  await prisma.admin.update({ where: { id }, data: { permisos } });
  volver(RUTA, { aviso: "guardado" });
}

export async function alternarAdmin(id: string) {
  await requerirTitular();
  const { prisma } = await import("@/lib/prisma");
  const a = await prisma.admin.findUnique({ where: { id }, select: { activo: true } });
  if (a) await prisma.admin.update({ where: { id }, data: { activo: !a.activo } });
  volver(RUTA, { aviso: "guardado" });
}
