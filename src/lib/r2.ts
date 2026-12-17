// Subida de imágenes a Cloudflare R2 (compatible con S3).
//
// El navegador sube el archivo DIRECTO a R2 con una dirección firmada que dura
// 5 minutos; así no pasa por Vercel (que limita el tamaño de las peticiones).
//
// Variables de entorno:
//   R2_ACCOUNT_ID          id de la cuenta de Cloudflare
//   R2_ACCESS_KEY_ID       clave de acceso del token de R2
//   R2_SECRET_ACCESS_KEY   clave secreta del token de R2
//   R2_BUCKET              nombre del bucket
//   R2_PUBLIC_URL          dirección pública del bucket, sin "/" final
//                          (ej. https://pub-xxxx.r2.dev o https://img.midominio.com)
import { randomBytes } from "node:crypto";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export const TIPOS_IMAGEN: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
};
export const MAX_BYTES = 5 * 1024 * 1024;
export const CARPETAS = ["noticias", "eventos", "productos"] as const;
export type Carpeta = (typeof CARPETAS)[number];

export function r2Configurado(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET &&
      process.env.R2_PUBLIC_URL,
  );
}

export async function firmarSubida(opts: {
  carpeta: Carpeta;
  tipo: string;
  bytes: number;
}): Promise<{ urlSubida: string; urlPublica: string }> {
  const extension = TIPOS_IMAGEN[opts.tipo];
  const cliente = new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
    // R2 no admite las sumas de verificación automáticas del SDK nuevo.
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
  const clave = `${opts.carpeta}/${Date.now()}-${randomBytes(5).toString("hex")}.${extension}`;
  const urlSubida = await getSignedUrl(
    cliente,
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET,
      Key: clave,
      ContentType: opts.tipo,
      ContentLength: opts.bytes,
      CacheControl: "public, max-age=31536000, immutable",
    }),
    { expiresIn: 300 },
  );
  const base = process.env.R2_PUBLIC_URL!.replace(/\/+$/, "");
  return { urlSubida, urlPublica: `${base}/${clave}` };
}
