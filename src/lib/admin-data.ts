// Consultas del panel de administración. Siempre usan la base de datos.
import type { EstadoPostulacion } from "./types";

async function db() {
  const { prisma } = await import("./prisma");
  return prisma;
}

export interface FiltrosPostulaciones {
  convocatoriaId?: string;
  areaId?: string;
  estado?: EstadoPostulacion;
}

export async function listarPostulaciones(f: FiltrosPostulaciones) {
  const prisma = await db();
  return prisma.postulacion.findMany({
    where: {
      convocatoriaId: f.convocatoriaId || undefined,
      areaId: f.areaId || undefined,
      estado: f.estado || undefined,
    },
    orderBy: { creadoEn: "desc" },
    take: 300,
    select: {
      id: true,
      nombres: true,
      apellidoPaterno: true,
      apellidoMaterno: true,
      correo: true,
      estado: true,
      creadoEn: true,
      area: { select: { nombre: true } },
      convocatoria: { select: { nombre: true } },
    },
  });
}

export async function getPostulacion(id: string) {
  const prisma = await db();
  return prisma.postulacion.findUnique({
    where: { id },
    include: {
      area: { select: { nombre: true } },
      convocatoria: { select: { nombre: true } },
      historial: { orderBy: { creadoEn: "desc" } },
    },
  });
}

export async function listarConvocatorias() {
  const prisma = await db();
  return prisma.convocatoria.findMany({
    orderBy: { abreEn: "desc" },
    include: { _count: { select: { postulaciones: true } } },
  });
}

export async function listarAreasAdmin() {
  const prisma = await db();
  return prisma.area.findMany({
    orderBy: { orden: "asc" },
    select: { id: true, nombre: true },
  });
}

export async function resumenPanel() {
  const prisma = await db();
  const ahora = new Date();
  const [porEstado, abierta, recientes] = await Promise.all([
    prisma.postulacion.groupBy({ by: ["estado"], _count: { _all: true } }),
    prisma.convocatoria.findFirst({
      where: { activa: true, abreEn: { lte: ahora }, cierraEn: { gte: ahora } },
      select: { nombre: true, cierraEn: true },
    }),
    prisma.postulacion.findMany({
      orderBy: { creadoEn: "desc" },
      take: 5,
      select: {
        id: true,
        nombres: true,
        apellidoPaterno: true,
        creadoEn: true,
        area: { select: { nombre: true } },
      },
    }),
  ]);
  return {
    abierta,
    recientes,
    conteo: Object.fromEntries(porEstado.map((e) => [e.estado, e._count._all])),
  };
}

export async function listarNoticiasAdmin() {
  const prisma = await db();
  return prisma.noticia.findMany({
    orderBy: { creadoEn: "desc" },
    select: { id: true, titulo: true, categoria: true, estado: true, publicadaEn: true },
  });
}

export async function getNoticiaAdmin(id: string) {
  const prisma = await db();
  return prisma.noticia.findUnique({ where: { id } });
}

export async function listarEventosAdmin() {
  const prisma = await db();
  return prisma.evento.findMany({
    orderBy: { inicio: "desc" },
    select: { id: true, titulo: true, tipo: true, estado: true, inicio: true },
  });
}

export async function getEventoAdmin(id: string) {
  const prisma = await db();
  return prisma.evento.findUnique({ where: { id } });
}

export async function listarAdmins() {
  const prisma = await db();
  return prisma.admin.findMany({ orderBy: { creadoEn: "asc" } });
}

// --- Tienda ----------------------------------------------------------------

export interface FiltrosPedidos {
  campanaId?: string;
  estado?: string;
  pago?: string;
}

export async function listarPedidos(f: FiltrosPedidos) {
  const prisma = await db();
  return prisma.pedido.findMany({
    where: {
      campanaId: f.campanaId || undefined,
      estado: (f.estado || undefined) as never,
      estadoPago: (f.pago || undefined) as never,
    },
    orderBy: { creadoEn: "desc" },
    take: 300,
    select: {
      id: true,
      codigo: true,
      nombreCliente: true,
      total: true,
      estado: true,
      estadoPago: true,
      creadoEn: true,
      campana: { select: { nombre: true } },
    },
  });
}

export async function getPedido(id: string) {
  const prisma = await db();
  return prisma.pedido.findUnique({
    where: { id },
    include: { items: true, campana: { select: { nombre: true } } },
  });
}

export async function listarCampanas() {
  const prisma = await db();
  return prisma.campana.findMany({
    orderBy: { ventaDesde: "desc" },
    include: { _count: { select: { pedidos: true, productos: true } } },
  });
}

export async function getCampana(id: string) {
  const prisma = await db();
  return prisma.campana.findUnique({ where: { id } });
}

export async function listarProductos(campanaId?: string) {
  const prisma = await db();
  return prisma.producto.findMany({
    where: { campanaId: campanaId || undefined },
    orderBy: [{ campanaId: "asc" }, { orden: "asc" }, { nombre: "asc" }],
    include: { campana: { select: { nombre: true } } },
  });
}

export async function getProducto(id: string) {
  const prisma = await db();
  return prisma.producto.findUnique({ where: { id } });
}
