"use server";

import { z } from "zod";
import { requerirAdmin } from "@/lib/admin";
import { slugify } from "@/lib/slug";
import { volver } from "@/lib/volver";

const RUTA = "/admin/noticias";

const urlHttps = z
  .string()
  .trim()
  .refine((v) => v === "" || /^https:\/\/\S+$/.test(v), "La dirección debe empezar con https://");

const esquema = z.object({
  titulo: z.string().trim().min(1).max(140),
  slug: z.string().trim().max(80).optional(),
  resumen: z.string().trim().min(1).max(300),
  contenidoMd: z.string().trim().min(1).max(30000),
  categoria: z.enum(["COMUNIDAD", "INVESTIGACION", "EDUCACION", "EVENTOS", "INNOVACION"]),
  autor: z.string().trim().min(1).max(80),
  portadaUrl: urlHttps,
  hashtags: z.string().trim().max(200),
  estado: z.enum(["BORRADOR", "PUBLICADA"]),
});

export async function guardarNoticia(id: string | null, formData: FormData) {
  await requerirAdmin("CONTENIDO");
  const origen = id ? `${RUTA}/${id}` : `${RUTA}/nueva`;
  const analisis = esquema.safeParse(Object.fromEntries(formData.entries()));
  if (!analisis.success) {
    volver(origen, { error: analisis.error.issues[0]?.message ?? "Revisa los campos de la noticia." });
  }
  const d = analisis.data!;
  const slug = slugify(d.slug || d.titulo);
  if (!slug) volver(origen, { error: "El identificador no es válido." });
  const hashtags = d.hashtags
    .split(/[\s,]+/)
    .map((h) => h.replace(/^#/, "").trim())
    .filter(Boolean)
    .slice(0, 8);

  const { prisma } = await import("@/lib/prisma");
  const datos = {
    slug,
    titulo: d.titulo,
    resumen: d.resumen,
    contenidoMd: d.contenidoMd,
    categoria: d.categoria,
    autor: d.autor,
    portadaUrl: d.portadaUrl || null,
    hashtags,
    estado: d.estado,
  };

  let destino: string;
  try {
    if (id) {
      const actual = await prisma.noticia.findUnique({ where: { id }, select: { publicadaEn: true } });
      await prisma.noticia.update({
        where: { id },
        data: {
          ...datos,
          publicadaEn: d.estado === "PUBLICADA" ? (actual?.publicadaEn ?? new Date()) : actual?.publicadaEn ?? null,
        },
      });
      destino = `${RUTA}/${id}`;
    } else {
      const creada = await prisma.noticia.create({
        data: { ...datos, publicadaEn: d.estado === "PUBLICADA" ? new Date() : null },
      });
      destino = `${RUTA}/${creada.id}`;
    }
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") {
      volver(origen, { error: "Ya existe una noticia con ese identificador." });
    }
    throw error;
  }
  volver(destino, { aviso: id ? "guardado" : "creado" });
}

export async function archivarNoticia(id: string) {
  await requerirAdmin("CONTENIDO");
  const { prisma } = await import("@/lib/prisma");
  await prisma.noticia.update({ where: { id }, data: { estado: "BORRADOR" } });
  volver(`${RUTA}/${id}`, { aviso: "archivado" });
}

export async function eliminarNoticia(id: string) {
  await requerirAdmin("CONTENIDO");
  const { prisma } = await import("@/lib/prisma");
  await prisma.noticia.delete({ where: { id } });
  volver(RUTA, { aviso: "eliminado" });
}
