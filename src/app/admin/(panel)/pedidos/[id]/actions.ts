"use server";

import { z } from "zod";
import { requerirAdmin } from "@/lib/admin";
import { volver } from "@/lib/volver";

const esquema = z.object({
  estado: z.enum(["NUEVO", "CONFIRMADO", "EN_PREPARACION", "ENTREGADO", "CANCELADO"]),
  estadoPago: z.enum(["PENDIENTE", "ADELANTO_RECIBIDO", "PAGADO", "REEMBOLSADO"]),
  notasInternas: z.string().trim().max(2000).optional(),
});

export async function actualizarPedido(id: string, formData: FormData) {
  await requerirAdmin("TIENDA");
  const ruta = `/admin/pedidos/${id}`;
  const analisis = esquema.safeParse(Object.fromEntries(formData.entries()));
  if (!analisis.success) volver(ruta, { error: "Revisa los datos del pedido." });
  const d = analisis.data!;

  const { prisma } = await import("@/lib/prisma");
  const resultado = await prisma.$transaction(async (tx) => {
    const p = await tx.pedido.findUnique({ where: { id }, include: { items: true } });
    if (!p) return "no-existe" as const;
    // Un pedido cancelado no se reactiva: el stock ya se devolvió.
    if (p.estado === "CANCELADO" && d.estado !== "CANCELADO") return "cancelado" as const;
    if (p.estado !== "CANCELADO" && d.estado === "CANCELADO") {
      for (const item of p.items) {
        await tx.producto.updateMany({
          where: { id: item.productoId, stock: { not: null } },
          data: { stock: { increment: item.cantidad } },
        });
      }
    }
    await tx.pedido.update({
      where: { id },
      data: { estado: d.estado, estadoPago: d.estadoPago, notasInternas: d.notasInternas || null },
    });
    return "ok" as const;
  });

  if (resultado === "no-existe") volver("/admin/pedidos", { error: "No se encontró el pedido." });
  if (resultado === "cancelado") {
    volver(ruta, { error: "Un pedido cancelado no se puede reactivar. Pide uno nuevo." });
  }
  volver(ruta, { aviso: "guardado" });
}
