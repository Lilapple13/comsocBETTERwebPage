"use server";

import { z } from "zod";
import { requerirAdmin } from "@/lib/admin";
import { diaLima } from "@/lib/lima";
import { slugify } from "@/lib/slug";
import { volver } from "@/lib/volver";

const RUTA = "/admin/convocatorias";

const esquema = z.object({
  nombre: z.string().trim().min(1).max(80),
  slug: z.string().trim().max(40).optional(),
  abreEn: z.string(),
  cierraEn: z.string(),
});

export async function crearConvocatoria(formData: FormData) {
  await requerirAdmin("POSTULACIONES");
  const analisis = esquema.safeParse(Object.fromEntries(formData.entries()));
  if (!analisis.success) volver(RUTA, { error: "Completa el nombre y las fechas." });
  const d = analisis.data!;
  const abreEn = diaLima(d.abreEn);
  const cierraEn = diaLima(d.cierraEn, true);
  if (!abreEn || !cierraEn) volver(RUTA, { error: "Las fechas no son válidas." });
  if (cierraEn! <= abreEn!) volver(RUTA, { error: "El cierre debe ser posterior a la apertura." });
  const slug = slugify(d.slug || d.nombre);
  if (!slug) volver(RUTA, { error: "El identificador no es válido." });

  const { prisma } = await import("@/lib/prisma");
  try {
    await prisma.convocatoria.create({
      data: { nombre: d.nombre, slug, abreEn: abreEn!, cierraEn: cierraEn!, activa: formData.get("activa") === "on" },
    });
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") {
      volver(RUTA, { error: "Ya existe una convocatoria con ese identificador." });
    }
    throw error;
  }
  volver(RUTA, { aviso: "creado" });
}

export async function alternarConvocatoria(id: string) {
  await requerirAdmin("POSTULACIONES");
  const { prisma } = await import("@/lib/prisma");
  const c = await prisma.convocatoria.findUnique({ where: { id }, select: { activa: true } });
  if (c) await prisma.convocatoria.update({ where: { id }, data: { activa: !c.activa } });
  volver(RUTA, { aviso: "guardado" });
}
