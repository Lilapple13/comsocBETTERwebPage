"use server";

import { z } from "zod";
import { requerirAdmin } from "@/lib/admin";
import { slugify } from "@/lib/slug";
import { volver } from "@/lib/volver";

const RUTA = "/admin/areas";

const esquema = z.object({
  nombre: z.string().trim().min(1, "Escribe el nombre del área.").max(80),
  descripcion: z.string().trim().max(600, "La descripción admite máximo 600 caracteres."),
  orden: z.coerce.number().int().min(0).max(999),
  slug: z.string().trim().max(60).optional(),
});

export async function guardarArea(id: string | null, formData: FormData) {
  await requerirAdmin("POSTULACIONES");
  const origen = id ? `${RUTA}/${id}` : `${RUTA}/nueva`;
  const analisis = esquema.safeParse(Object.fromEntries(formData.entries()));
  if (!analisis.success) {
    volver(origen, { error: analisis.error.issues[0]?.message ?? "Revisa los campos del área." });
  }
  const d = analisis.data!;
  const slug = slugify(d.slug || d.nombre);
  if (!slug) volver(origen, { error: "El identificador no es válido." });
  const activa = formData.get("activa") === "on";

  const { prisma } = await import("@/lib/prisma");
  const datos = { slug, nombre: d.nombre, descripcion: d.descripcion || null, orden: d.orden, activa };

  let destino: string;
  try {
    if (id) {
      await prisma.area.update({ where: { id }, data: datos });
      destino = `${RUTA}/${id}`;
    } else {
      const creada = await prisma.area.create({ data: datos });
      destino = `${RUTA}/${creada.id}`;
    }
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") {
      volver(origen, { error: "Ya existe un área con ese identificador." });
    }
    throw error;
  }
  volver(destino, { aviso: id ? "guardado" : "creado" });
}

// Solo se puede eliminar un área sin postulaciones; si las tiene, hay que ocultarla.
export async function eliminarArea(id: string) {
  await requerirAdmin("POSTULACIONES");
  const { prisma } = await import("@/lib/prisma");
  const usadas = await prisma.postulacion.count({ where: { areaId: id } });
  if (usadas > 0) {
    volver(`${RUTA}/${id}`, {
      error: "Esta área tiene postulaciones. Desmarca «Área visible» para ocultarla en vez de eliminarla.",
    });
  }
  await prisma.area.delete({ where: { id } });
  volver(RUTA, { aviso: "eliminado" });
}
