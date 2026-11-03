// Lectura de datos para las páginas públicas.
//
// Origen de los datos:
//  - Con DATABASE_URL definida: la base de datos (PostgreSQL con Prisma).
//  - Sin DATABASE_URL y en desarrollo: datos de ejemplo en memoria.
//  - Sin DATABASE_URL y en producción: error, para no publicar datos de ejemplo
//    por accidente.
import {
  AREAS_EJEMPLO,
  NOTICIAS_EJEMPLO,
  eventosEjemplo,
} from "./sample-data";
import type {
  Area,
  CategoriaNoticia,
  Convocatoria,
  Evento,
  Noticia,
} from "./types";

// ¿El sitio está mostrando datos de ejemplo? (nunca lanza error)
export function modoEjemplo(): boolean {
  return !process.env.DATABASE_URL && process.env.NODE_ENV !== "production";
}

function usaDatosDeEjemplo(): boolean {
  if (process.env.DATABASE_URL) return false;
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "Falta DATABASE_URL. En producción el sitio necesita la base de datos.",
    );
  }
  return true;
}

async function db() {
  const { prisma } = await import("./prisma");
  return prisma;
}

function noticiaDeEjemplo(
  n: (typeof NOTICIAS_EJEMPLO)[number],
  indice: number,
): Noticia {
  return { id: `ejemplo-noticia-${indice}`, ...n };
}

export async function getAreas(): Promise<Area[]> {
  if (usaDatosDeEjemplo()) {
    return AREAS_EJEMPLO.map((a, i) => ({
      id: `ejemplo-area-${i}`,
      slug: a.slug,
      nombre: a.nombre,
      descripcion: a.descripcion,
    }));
  }
  const prisma = await db();
  return prisma.area.findMany({
    where: { activa: true },
    orderBy: { orden: "asc" },
    select: { id: true, slug: true, nombre: true, descripcion: true },
  });
}

export async function getNoticias(
  categoria?: CategoriaNoticia,
  limite?: number,
): Promise<Noticia[]> {
  if (usaDatosDeEjemplo()) {
    const todas = NOTICIAS_EJEMPLO.map(noticiaDeEjemplo)
      .filter((n) => !categoria || n.categoria === categoria)
      .sort((a, b) => +b.publicadaEn! - +a.publicadaEn!);
    return limite ? todas.slice(0, limite) : todas;
  }
  const prisma = await db();
  return prisma.noticia.findMany({
    where: { estado: "PUBLICADA", ...(categoria ? { categoria } : {}) },
    orderBy: { publicadaEn: "desc" },
    take: limite,
  });
}

export async function getNoticia(slug: string): Promise<Noticia | null> {
  if (usaDatosDeEjemplo()) {
    const indice = NOTICIAS_EJEMPLO.findIndex((n) => n.slug === slug);
    return indice === -1
      ? null
      : noticiaDeEjemplo(NOTICIAS_EJEMPLO[indice], indice);
  }
  const prisma = await db();
  return prisma.noticia.findFirst({ where: { slug, estado: "PUBLICADA" } });
}

export async function getEventos(): Promise<{
  proximos: Evento[];
  pasados: Evento[];
}> {
  const ahora = new Date();
  let todos: Evento[];
  if (usaDatosDeEjemplo()) {
    todos = eventosEjemplo();
  } else {
    const prisma = await db();
    todos = await prisma.evento.findMany({
      where: { estado: "PUBLICADA" },
      orderBy: { inicio: "asc" },
    });
  }
  const terminado = (e: Evento) => (e.fin ?? e.inicio) < ahora;
  return {
    proximos: todos.filter((e) => !terminado(e)),
    pasados: todos.filter(terminado).sort((a, b) => +b.inicio - +a.inicio),
  };
}

// Convocatoria abierta ahora mismo, o null si no hay.
export async function getConvocatoriaAbierta(): Promise<Convocatoria | null> {
  if (usaDatosDeEjemplo()) {
    // Para ver el estado "abierta" en desarrollo: SAMPLE_CONVOCATORIA_ABIERTA=1
    if (process.env.SAMPLE_CONVOCATORIA_ABIERTA !== "1") return null;
    const dia = 24 * 60 * 60 * 1000;
    return {
      id: "ejemplo-convocatoria",
      slug: "ejemplo",
      nombre: "Convocatoria de ejemplo",
      abreEn: new Date(Date.now() - 5 * dia),
      cierraEn: new Date(Date.now() + 14 * dia),
    };
  }
  const prisma = await db();
  const ahora = new Date();
  return prisma.convocatoria.findFirst({
    where: { activa: true, abreEn: { lte: ahora }, cierraEn: { gte: ahora } },
    orderBy: { cierraEn: "asc" },
    select: { id: true, slug: true, nombre: true, abreEn: true, cierraEn: true },
  });
}

// ---------------------------------------------------------------------------
// Postulaciones

export type ResultadoPostulacion =
  | { estado: "ok"; areaNombre: string; convocatoriaNombre: string }
  | { estado: "sin_convocatoria" | "area_invalida" | "duplicada" };

// Guarda una postulación en la convocatoria abierta. En modo de ejemplo
// valida pero no guarda nada.
export async function registrarPostulacion(
  d: import("./postulacion").DatosPostulacion,
): Promise<ResultadoPostulacion> {
  const convocatoria = await getConvocatoriaAbierta();
  if (!convocatoria) return { estado: "sin_convocatoria" };

  if (usaDatosDeEjemplo()) {
    const area = AREAS_EJEMPLO.find((a) => a.slug === d.areaSlug);
    if (!area) return { estado: "area_invalida" };
    console.log("[modo de ejemplo] postulación recibida y NO guardada:", d.correo);
    return {
      estado: "ok",
      areaNombre: area.nombre,
      convocatoriaNombre: convocatoria.nombre,
    };
  }

  const prisma = await db();
  const area = await prisma.area.findFirst({
    where: { slug: d.areaSlug, activa: true },
    select: { id: true, nombre: true },
  });
  if (!area) return { estado: "area_invalida" };

  const repetida = await prisma.postulacion.findFirst({
    where: {
      correo: d.correo,
      areaId: area.id,
      convocatoriaId: convocatoria.id,
    },
    select: { id: true },
  });
  if (repetida) return { estado: "duplicada" };

  await prisma.postulacion.create({
    data: {
      nombres: d.nombres,
      apellidoPaterno: d.apellidoPaterno,
      apellidoMaterno: d.apellidoMaterno,
      correo: d.correo,
      telefono: d.telefono ?? null,
      universidad: d.universidad,
      carrera: d.carrera,
      ciclo: d.ciclo ?? null,
      codigoAlumno: d.codigoAlumno ?? null,
      motivacion: d.motivacion,
      consentimiento: true,
      areaId: area.id,
      convocatoriaId: convocatoria.id,
    },
  });
  return {
    estado: "ok",
    areaNombre: area.nombre,
    convocatoriaNombre: convocatoria.nombre,
  };
}
