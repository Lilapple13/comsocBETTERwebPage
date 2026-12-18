"use server";

import { z } from "zod";
import { requerirAdmin } from "@/lib/admin";
import { slugify } from "@/lib/slug";
import { volver } from "@/lib/volver";

const RUTA = "/admin/productos";

const esquema = z.object({
  campanaId: z.string().min(1, "Elige una campaña."),
  nombre: z.string().trim().min(1, "Escribe el nombre.").max(100),
  slug: z.string().trim().max(60).optional(),
  descripcion: z.string().trim().min(1, "Escribe la descripción.").max(500),
  tipo: z.enum(["PRINCIPAL", "EXTRA"]),
  precio: z
    .string()
    .trim()
    .regex(/^\d{1,6}([.,]\d{1,2})?$/, "El precio debe ser un número, ej. 25 o 25.50."),
  stock: z.string().trim(),
  orden: z.coerce.number().int().min(-999).max(999),
  imagenUrl: z
    .string()
    .trim()
    .refine((v) => v === "" || /^https:\/\/\S+$/.test(v), "La imagen debe empezar con https://"),
});

export async function guardarProducto(id: string | null, formData: FormData) {
  await requerirAdmin("TIENDA");
  const origen = id ? `${RUTA}/${id}` : `${RUTA}/nuevo`;
  const analisis = esquema.safeParse(Object.fromEntries(formData.entries()));
  if (!analisis.success) volver(origen, { error: analisis.error.issues[0]?.message ?? "Revisa los campos." });
  const d = analisis.data!;
  const precio = Number(d.precio.replace(",", "."));
  if (!(precio > 0)) volver(origen, { error: "El precio debe ser mayor que 0." });
  let stock: number | null = null;
  if (d.stock !== "") {
    stock = Number(d.stock);
    if (!Number.isInteger(stock) || stock < 0) volver(origen, { error: "El stock debe ser un número entero, o vacío." });
  }
  const slug = slugify(d.slug || d.nombre);
  if (!slug) volver(origen, { error: "El identificador no es válido." });

  const datos = {
    campanaId: d.campanaId,
    nombre: d.nombre,
    slug,
    descripcion: d.descripcion,
    tipo: d.tipo,
    precio,
    imagenUrl: d.imagenUrl || null,
    stock,
    orden: d.orden,
    requiereFoto: formData.get("requiereFoto") === "on",
    activo: formData.get("activo") === "on",
  };
  const { prisma } = await import("@/lib/prisma");
  let destino: string;
  try {
    if (id) {
      await prisma.producto.update({ where: { id }, data: datos });
      destino = `${RUTA}/${id}`;
    } else {
      const p = await prisma.producto.create({ data: datos });
      destino = `${RUTA}/${p.id}`;
    }
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") volver(origen, { error: "Ya hay un producto con ese identificador en la campaña." });
    throw error;
  }
  volver(destino, { aviso: id ? "guardado" : "creado" });
}

export async function archivarProducto(id: string) {
  await requerirAdmin("TIENDA");
  const { prisma } = await import("@/lib/prisma");
  await prisma.producto.update({ where: { id }, data: { activo: false } });
  volver(`${RUTA}/${id}`, { aviso: "archivado" });
}

// Solo se puede eliminar un producto sin pedidos; si los tiene, hay que ocultarlo.
export async function eliminarProducto(id: string) {
  await requerirAdmin("TIENDA");
  const { prisma } = await import("@/lib/prisma");
  const usados = await prisma.pedidoItem.count({ where: { productoId: id } });
  if (usados > 0) {
    volver(`${RUTA}/${id}`, {
      error: "Este producto tiene pedidos asociados. Archívalo o desmarca «Activo» para ocultarlo en vez de eliminarlo.",
    });
  }
  await prisma.producto.delete({ where: { id } });
  volver(RUTA, { aviso: "eliminado" });
}
