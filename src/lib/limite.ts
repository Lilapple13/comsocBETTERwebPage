// Límite de envíos por IP para los formularios públicos.
//
// Cuenta los envíos recientes de cada IP en la base de datos (en Vercel cada
// petición puede caer en un servidor distinto, así que la memoria no sirve).
// Solo se guarda un hash de la IP, nunca la IP. Si la base falla, NO se bloquea
// a nadie: el límite es una protección extra, no un requisito para enviar.
import { createHash } from "node:crypto";

export type TipoEnvio = "postulacion" | "pedido";

// Máximo de envíos por IP en la ventana. Una red compartida (por ejemplo la del
// campus) comparte IP, por eso los números no son muy bajos.
export const LIMITES: Record<TipoEnvio, { max: number; minutos: number }> = {
  postulacion: { max: 8, minutos: 60 },
  pedido: { max: 10, minutos: 60 },
};

export const MENSAJE_LIMITE =
  "Hiciste demasiados envíos en poco tiempo. Espera un rato y vuelve a intentarlo.";

async function db() {
  const { prisma } = await import("./prisma");
  return prisma;
}

function hashDeIp(ip: string): string {
  const sal = process.env.AUTH_SECRET ?? "desarrollo";
  return createHash("sha256").update(`${sal}:${ip}`).digest("hex");
}

/** ¿Esta IP ya llegó al máximo de envíos de este tipo? */
export async function superaLimite(tipo: TipoEnvio, ip: string | undefined): Promise<boolean> {
  if (!ip || !process.env.DATABASE_URL) return false;
  try {
    const { max, minutos } = LIMITES[tipo];
    const prisma = await db();
    const desde = new Date(Date.now() - minutos * 60_000);
    const total = await prisma.intentoEnvio.count({
      where: { tipo, ipHash: hashDeIp(ip), creadoEn: { gte: desde } },
    });
    return total >= max;
  } catch (error) {
    console.error("[límite] no se pudo consultar:", error);
    return false;
  }
}

/** Anota un envío de esta IP y limpia los registros viejos. */
export async function registrarIntento(tipo: TipoEnvio, ip: string | undefined): Promise<void> {
  if (!ip || !process.env.DATABASE_URL) return;
  try {
    const prisma = await db();
    await prisma.intentoEnvio.create({ data: { tipo, ipHash: hashDeIp(ip) } });
    await prisma.intentoEnvio.deleteMany({
      where: { creadoEn: { lt: new Date(Date.now() - 2 * 24 * 60 * 60_000) } },
    });
  } catch (error) {
    console.error("[límite] no se pudo registrar:", error);
  }
}

