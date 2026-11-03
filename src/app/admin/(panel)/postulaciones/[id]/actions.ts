"use server";

import { z } from "zod";
import { requerirAdmin } from "@/lib/admin";
import { correoPorEstado } from "@/lib/correos";
import { enviarCorreo } from "@/lib/email";
import { desdeLima } from "@/lib/lima";
import { volver } from "@/lib/volver";

const esquema = z.object({
  estado: z.enum(["RECIBIDA", "EN_REVISION", "ENTREVISTA", "ACEPTADA", "DECLINADA"]),
  entrevistaEn: z.string().optional(),
  nota: z.string().trim().max(500).optional(),
  mensaje: z.string().trim().max(1000).optional(),
});

export async function cambiarEstado(id: string, formData: FormData) {
  const admin = await requerirAdmin("POSTULACIONES");
  const ruta = `/admin/postulaciones/${id}`;
  const analisis = esquema.safeParse(Object.fromEntries(formData.entries()));
  if (!analisis.success) volver(ruta, { error: "Revisa los datos del cambio de estado." });
  const d = analisis.data!;

  const entrevistaEn = desdeLima(d.entrevistaEn);
  if (d.estado === "ENTREVISTA" && !entrevistaEn) {
    volver(ruta, { error: "Para pasar a Entrevista indica la fecha y hora." });
  }

  const { prisma } = await import("@/lib/prisma");
  const actual = await prisma.postulacion.findUnique({
    where: { id },
    include: { area: { select: { nombre: true } }, convocatoria: { select: { nombre: true } } },
  });
  if (!actual) volver("/admin/postulaciones", { error: "No se encontró la postulación." });
  const p = actual!;

  await prisma.$transaction([
    prisma.postulacion.update({
      where: { id },
      data: {
        estado: d.estado,
        entrevistaEn: d.estado === "ENTREVISTA" ? entrevistaEn : p.entrevistaEn,
      },
    }),
    prisma.postulacionHistorial.create({
      data: {
        postulacionId: id,
        estadoAnterior: p.estado,
        estadoNuevo: d.estado,
        adminCorreo: admin.correo,
        nota: d.nota || null,
      },
    }),
  ]);

  if (formData.get("avisar") === "on") {
    const correo = correoPorEstado(d.estado, {
      nombres: p.nombres,
      areaNombre: p.area.nombre,
      convocatoria: p.convocatoria.nombre,
      entrevistaEn: d.estado === "ENTREVISTA" ? entrevistaEn : null,
      mensaje: d.mensaje || undefined,
    });
    // Recibida y En revisión no se notifican: se ignora la casilla.
    if (correo) {
      if (await enviarCorreo({ para: p.correo, ...correo })) {
        await prisma.postulacion.update({ where: { id }, data: { notificadoEn: new Date() } });
      } else {
        volver(ruta, {
          error: "El estado se guardó, pero no se pudo enviar el correo. Avísale a la persona por otro medio.",
        });
      }
    }
  }
  volver(ruta, { aviso: "guardado" });
}

export async function guardarNotas(id: string, formData: FormData) {
  await requerirAdmin("POSTULACIONES");
  const notas = String(formData.get("notasInternas") ?? "").trim().slice(0, 2000);
  const { prisma } = await import("@/lib/prisma");
  await prisma.postulacion.update({
    where: { id },
    data: { notasInternas: notas || null },
  });
  volver(`/admin/postulaciones/${id}`, { aviso: "guardado" });
}
