"use server";

import { z } from "zod";
import { requerirAdmin } from "@/lib/admin";
import { desdeLima } from "@/lib/lima";
import { slugify } from "@/lib/slug";
import { volver } from "@/lib/volver";

const RUTA = "/admin/eventos";

const urlHttps = z
  .string()
  .trim()
  .refine((v) => v === "" || /^https:\/\/\S+$/.test(v), "La dirección debe empezar con https://");

// Imagen: dirección https o ruta del propio sitio (ej. /eventos/foto.webp).
const imagen = z
  .string()
  .trim()
  .refine(
    (v) => v === "" || /^https:\/\/\S+$/.test(v) || /^\/[\w\-./]+$/.test(v),
    "La imagen debe empezar con https:// o ser una ruta del sitio como /eventos/foto.webp",
  );

const esquema = z.object({
  titulo: z.string().trim().min(1).max(140),
  slug: z.string().trim().max(80).optional(),
  descripcion: z.string().trim().min(1).max(5000),
  tipo: z.enum(["WORKSHOP", "CHARLA", "HACKATON", "CONGRESO", "NETWORKING", "VISITA", "COMPETENCIA", "OTRO"]),
  modalidad: z.enum(["", "PRESENCIAL", "VIRTUAL", "HIBRIDO"]),
  audiencia: z.enum(["", "MIEMBROS", "COMUNIDAD_PUCP", "PUBLICO"]),
  fechaTexto: z.string().trim().max(40),
  lugar: z.string().trim().max(120),
  inicio: z.string().min(1, "Indica cuándo empieza."),
  fin: z.string(),
  imagenUrl: imagen,
  enlaceExterno: urlHttps,
  estado: z.enum(["BORRADOR", "PUBLICADA"]),
});

export async function guardarEvento(id: string | null, formData: FormData) {
  await requerirAdmin("CONTENIDO");
  const origen = id ? `${RUTA}/${id}` : `${RUTA}/nuevo`;
  const analisis = esquema.safeParse(Object.fromEntries(formData.entries()));
  if (!analisis.success) {
    volver(origen, { error: analisis.error.issues[0]?.message ?? "Revisa los campos del evento." });
  }
  const d = analisis.data!;
  const inicio = desdeLima(d.inicio);
  const fin = d.fin ? desdeLima(d.fin) : null;
  if (!inicio) volver(origen, { error: "La fecha de inicio no es válida." });
  if (d.fin && !fin) volver(origen, { error: "La fecha de fin no es válida." });
  if (fin && fin < inicio!) volver(origen, { error: "El fin no puede ser anterior al inicio." });
  const slug = slugify(d.slug || d.titulo);
  if (!slug) volver(origen, { error: "El identificador no es válido." });

  const datos = {
    slug,
    titulo: d.titulo,
    descripcion: d.descripcion,
    tipo: d.tipo,
    lugar: d.lugar || null,
    modalidad: d.modalidad || null,
    audiencia: d.audiencia || null,
    fechaTexto: d.fechaTexto || null,
    inicio: inicio!,
    fin,
    imagenUrl: d.imagenUrl || null,
    enlaceExterno: d.enlaceExterno || null,
    estado: d.estado,
  };

  const { prisma } = await import("@/lib/prisma");
  let destino: string;
  try {
    if (id) {
      await prisma.evento.update({ where: { id }, data: datos });
      destino = `${RUTA}/${id}`;
    } else {
      const creado = await prisma.evento.create({ data: datos });
      destino = `${RUTA}/${creado.id}`;
    }
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") {
      volver(origen, { error: "Ya existe un evento con ese identificador." });
    }
    throw error;
  }
  volver(destino, { aviso: id ? "guardado" : "creado" });
}

export async function archivarEvento(id: string) {
  await requerirAdmin("CONTENIDO");
  const { prisma } = await import("@/lib/prisma");
  await prisma.evento.update({ where: { id }, data: { estado: "BORRADOR" } });
  volver(`${RUTA}/${id}`, { aviso: "archivado" });
}

export async function eliminarEvento(id: string) {
  await requerirAdmin("CONTENIDO");
  const { prisma } = await import("@/lib/prisma");
  await prisma.evento.delete({ where: { id } });
  volver(RUTA, { aviso: "eliminado" });
}
