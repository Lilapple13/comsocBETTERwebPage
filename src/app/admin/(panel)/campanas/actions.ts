"use server";

import { z } from "zod";
import { requerirAdmin } from "@/lib/admin";
import { diaLima } from "@/lib/lima";
import { slugify } from "@/lib/slug";
import { volver } from "@/lib/volver";

const RUTA = "/admin/campanas";

const esquema = z.object({
  nombre: z.string().trim().min(1, "Escribe el nombre.").max(100),
  slug: z.string().trim().max(60).optional(),
  descripcion: z.string().trim().max(500),
  ventaDesde: z.string(),
  ventaHasta: z.string(),
  fechaEntrega: z.string(),
  zonaEntrega: z.string().trim().max(100),
});

export async function guardarCampana(id: string | null, formData: FormData) {
  await requerirAdmin("TIENDA");
  const origen = id ? `${RUTA}/${id}` : `${RUTA}/nueva`;
  const analisis = esquema.safeParse(Object.fromEntries(formData.entries()));
  if (!analisis.success) volver(origen, { error: analisis.error.issues[0]?.message ?? "Revisa los campos." });
  const d = analisis.data!;
  const ventaDesde = diaLima(d.ventaDesde);
  const ventaHasta = diaLima(d.ventaHasta, true);
  const fechaEntrega = d.fechaEntrega ? diaLima(d.fechaEntrega) : null;
  if (!ventaDesde || !ventaHasta) volver(origen, { error: "Las fechas de venta no son válidas." });
  if (d.fechaEntrega && !fechaEntrega) volver(origen, { error: "La fecha de entrega no es válida." });
  if (ventaHasta! <= ventaDesde!) volver(origen, { error: "El cierre debe ser posterior al inicio de la venta." });
  const slug = slugify(d.slug || d.nombre);
  if (!slug) volver(origen, { error: "El identificador no es válido." });

  const datos = {
    nombre: d.nombre,
    slug,
    descripcion: d.descripcion || null,
    ventaDesde: ventaDesde!,
    ventaHasta: ventaHasta!,
    fechaEntrega,
    zonaEntrega: d.zonaEntrega || null,
    activa: formData.get("activa") === "on",
  };
  const { prisma } = await import("@/lib/prisma");
  let destino: string;
  try {
    if (id) {
      await prisma.campana.update({ where: { id }, data: datos });
      destino = `${RUTA}/${id}`;
    } else {
      const c = await prisma.campana.create({ data: datos });
      destino = `${RUTA}/${c.id}`;
    }
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") volver(origen, { error: "Ya existe una campaña con ese identificador." });
    throw error;
  }
  volver(destino, { aviso: id ? "guardado" : "creado" });
}
