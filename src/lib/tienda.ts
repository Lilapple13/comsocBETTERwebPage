// Lógica de la tienda: campaña activa, creación de pedidos y mensaje de WhatsApp.
import type { DatosPedido } from "./pedido";
import { formatearFecha, formatearSoles } from "./format";
import { METODOS_PAGO, type CampanaTienda, type MetodoPago } from "./types";

async function db() {
  const { prisma } = await import("./prisma");
  return prisma;
}

const aCentimos = (monto: { toString(): string } | number) => Math.round(Number(monto.toString()) * 100);

// Campaña en venta ahora mismo (activa y dentro de sus fechas), o null.
export async function getCampanaActiva(): Promise<CampanaTienda | null> {
  if (!process.env.DATABASE_URL) return null;
  const prisma = await db();
  const ahora = new Date();
  const c = await prisma.campana.findFirst({
    where: { activa: true, ventaDesde: { lte: ahora }, ventaHasta: { gte: ahora } },
    orderBy: { ventaHasta: "asc" },
    include: { productos: { where: { activo: true }, orderBy: [{ orden: "asc" }, { nombre: "asc" }] } },
  });
  if (!c) return null;
  return {
    id: c.id,
    slug: c.slug,
    nombre: c.nombre,
    descripcion: c.descripcion,
    ventaHasta: c.ventaHasta,
    fechaEntrega: c.fechaEntrega,
    zonaEntrega: c.zonaEntrega,
    productos: c.productos.map((p) => ({
      id: p.id,
      nombre: p.nombre,
      descripcion: p.descripcion,
      tipo: p.tipo,
      precio: Number(p.precio.toString()),
      imagenUrl: p.imagenUrl,
      requiereFoto: p.requiereFoto,
      disponible: p.stock,
    })),
  };
}

export type ResultadoPedido =
  | {
      estado: "ok";
      codigo: string;
      total: number;
      texto: string;
      correoCliente: string | null;
    }
  | { estado: "error"; mensaje: string };

function codigoAleatorio(slug: string): string {
  const prefijo = (slug.replace(/[^a-z]/gi, "").slice(0, 3) || "PED").toUpperCase();
  return `${prefijo}-${Math.floor(1000 + Math.random() * 9000)}`;
}

// Crea el pedido con precios y stock leídos de la base (nunca del navegador).
export async function crearPedido(d: DatosPedido): Promise<ResultadoPedido> {
  const prisma = await db();
  const ahora = new Date();
  const campana = await prisma.campana.findFirst({
    where: { id: d.campanaId, activa: true, ventaDesde: { lte: ahora }, ventaHasta: { gte: ahora } },
    include: { productos: { where: { activo: true } } },
  });
  if (!campana) return { estado: "error", mensaje: "Esta campaña ya no está en venta." };

  // Junta cantidades por producto (por si el mismo llega repetido).
  const cantidades = new Map<string, number>();
  for (const l of d.lineas as { productoId: string; cantidad: number }[]) {
    cantidades.set(l.productoId, (cantidades.get(l.productoId) ?? 0) + l.cantidad);
  }
  type Producto = (typeof campana.productos)[number];
  const items: { producto: Producto; cantidad: number }[] = [];
  for (const [productoId, cantidad] of cantidades) {
    const p = campana.productos.find((x) => x.id === productoId);
    if (!p) return { estado: "error", mensaje: "Uno de los productos ya no está disponible. Actualiza la página." };
    if (cantidad > 20) return { estado: "error", mensaje: "Máximo 20 unidades por producto." };
    items.push({ producto: p, cantidad });
  }
  if (!items.some((i) => i.producto.tipo === "PRINCIPAL")) {
    return { estado: "error", mensaje: "Elige al menos un producto principal." };
  }
  const totalCentimos = items.reduce((s, i) => s + aCentimos(i.producto.precio) * i.cantidad, 0);
  const total = totalCentimos / 100;

  for (let intento = 0; intento < 6; intento++) {
    const codigo = codigoAleatorio(campana.slug);
    try {
      await prisma.$transaction(async (tx) => {
        // Descuenta stock solo si alcanza; si no, deshace todo.
        for (const { producto, cantidad } of items) {
          if (producto.stock === null) continue;
          const r = await tx.producto.updateMany({
            where: { id: producto.id, stock: { gte: cantidad } },
            data: { stock: { decrement: cantidad } },
          });
          if (r.count === 0) throw new Error(`SIN_STOCK:${producto.nombre}`);
        }
        await tx.pedido.create({
          data: {
            codigo,
            campanaId: campana.id,
            nombreCliente: d.nombreCliente,
            correo: d.correo ?? null,
            telefono: d.telefono,
            ubicacionEntrega: d.ubicacionEntrega,
            fechaEntrega: campana.fechaEntrega,
            dedicatoria: d.dedicatoria ?? null,
            notaDigital: d.notaDigital ?? null,
            metodoPago: d.metodoPago,
            total,
            items: {
              create: items.map(({ producto, cantidad }) => ({
                productoId: producto.id,
                nombreProducto: producto.nombre,
                precioUnitario: producto.precio,
                cantidad,
              })),
            },
          },
        });
      });
      const pideFoto = items.some((i) => i.producto.requiereFoto);
      return {
        estado: "ok",
        codigo,
        total,
        correoCliente: d.correo ?? null,
        texto: textoWhatsapp({
          codigo,
          nombre: d.nombreCliente,
          lineas: items.map((i) => ({
            nombre: i.producto.nombre,
            cantidad: i.cantidad,
            subtotal: (aCentimos(i.producto.precio) * i.cantidad) / 100,
          })),
          total,
          ubicacion: d.ubicacionEntrega,
          fechaEntrega: campana.fechaEntrega,
          metodoPago: d.metodoPago,
          dedicatoria: d.dedicatoria,
          pideFoto,
        }),
      };
    } catch (error) {
      const msg = error instanceof Error ? error.message : "";
      if (msg.startsWith("SIN_STOCK:")) {
        return { estado: "error", mensaje: `Ya no queda stock suficiente de "${msg.slice(10)}". Ajusta la cantidad.` };
      }
      if ((error as { code?: string }).code === "P2002") continue; // código repetido: probar otro
      throw error;
    }
  }
  return { estado: "error", mensaje: "No pudimos generar tu pedido. Inténtalo otra vez." };
}

interface DatosTexto {
  codigo: string;
  nombre: string;
  lineas: { nombre: string; cantidad: number; subtotal: number }[];
  total: number;
  ubicacion: string;
  fechaEntrega: Date | null;
  metodoPago: MetodoPago;
  dedicatoria?: string;
  pideFoto: boolean;
}

export function textoWhatsapp(d: DatosTexto): string {
  return [
    `Hola, soy ${d.nombre}. Hice el pedido ${d.codigo} en la tienda del capítulo.`,
    "",
    "Pedido:",
    ...d.lineas.map((l) => `- ${l.cantidad} × ${l.nombre}: ${formatearSoles(l.subtotal)}`),
    `Total: ${formatearSoles(d.total)}`,
    "",
    `Entrega: ${d.ubicacion}${d.fechaEntrega ? ` (${formatearFecha(d.fechaEntrega)})` : ""}`,
    `Pago: ${METODOS_PAGO[d.metodoPago]}`,
    ...(d.dedicatoria ? [`Dedicatoria: ${d.dedicatoria}`] : []),
    "",
    d.metodoPago === "CONTRAENTREGA"
      ? "Pagaré al recibir mi pedido."
      : "Adjunto en este chat mi comprobante de pago.",
    ...(d.pideFoto ? ["También adjunto la foto de referencia."] : []),
  ].join("\n");
}

// Enlace wa.me con el mensaje ya escrito. WHATSAPP_NUMERO: solo dígitos con
// código de país, ej. 51999888777. Sin número devuelve null.
export function urlWhatsapp(texto: string): string | null {
  const numero = (process.env.WHATSAPP_NUMERO ?? "").replace(/\D/g, "");
  if (!numero) return null;
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}

export interface PedidoPublico {
  codigo: string;
  campana: string;
  estado: keyof typeof import("./types").ESTADOS_PEDIDO;
  estadoPago: keyof typeof import("./types").ESTADOS_PAGO;
  metodoPago: MetodoPago;
  total: number;
  ubicacionEntrega: string;
  fechaEntrega: Date | null;
  creadoEn: Date;
  items: { nombreProducto: string; cantidad: number; subtotal: number }[];
}

// Consulta pública por código corto (ej. "CAM-4076"). No devuelve datos
// personales del cliente (correo, teléfono, nombre o dedicatoria).
export async function getPedidoPorCodigo(raw: string): Promise<PedidoPublico | null> {
  const codigo = raw.trim().toUpperCase();
  if (!/^[A-Z]{2,5}-\d{3,6}$/.test(codigo)) return null;
  if (!process.env.DATABASE_URL) return null;
  const prisma = await db();
  const p = await prisma.pedido.findUnique({
    where: { codigo },
    select: {
      codigo: true,
      estado: true,
      estadoPago: true,
      metodoPago: true,
      total: true,
      ubicacionEntrega: true,
      fechaEntrega: true,
      creadoEn: true,
      campana: { select: { nombre: true, fechaEntrega: true } },
      items: { select: { nombreProducto: true, precioUnitario: true, cantidad: true } },
    },
  });
  if (!p) return null;
  return {
    codigo: p.codigo,
    campana: p.campana.nombre,
    estado: p.estado,
    estadoPago: p.estadoPago,
    metodoPago: p.metodoPago,
    total: Number(p.total.toString()),
    ubicacionEntrega: p.ubicacionEntrega,
    fechaEntrega: p.fechaEntrega ?? p.campana.fechaEntrega,
    creadoEn: p.creadoEn,
    items: p.items.map((i) => ({
      nombreProducto: i.nombreProducto,
      cantidad: i.cantidad,
      subtotal: (aCentimos(i.precioUnitario) * i.cantidad) / 100,
    })),
  };
}
