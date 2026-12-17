import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { buscarAdmin, type Permiso } from "@/lib/admin";
import {
  CARPETAS,
  MAX_BYTES,
  TIPOS_IMAGEN,
  firmarSubida,
  r2Configurado,
  type Carpeta,
} from "@/lib/r2";

// Pide una dirección firmada para subir una imagen a R2.
// Solo administradores con permiso sobre esa sección.
export async function POST(req: Request) {
  const sesion = await auth();
  const admin = sesion?.user?.email ? await buscarAdmin(sesion.user.email) : null;
  if (!admin) return NextResponse.json({ error: "Inicia sesión de nuevo." }, { status: 401 });

  let cuerpo: { carpeta?: string; tipo?: string; bytes?: number };
  try {
    cuerpo = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }
  const { carpeta, tipo, bytes } = cuerpo;

  if (!carpeta || !(CARPETAS as readonly string[]).includes(carpeta)) {
    return NextResponse.json({ error: "Carpeta inválida." }, { status: 400 });
  }
  const permiso: Permiso = carpeta === "productos" ? "TIENDA" : "CONTENIDO";
  if (!admin.permisos.includes(permiso)) {
    return NextResponse.json({ error: "No tienes permiso para subir aquí." }, { status: 403 });
  }
  if (!tipo || !TIPOS_IMAGEN[tipo]) {
    return NextResponse.json({ error: "Usa una imagen WebP, JPG o PNG." }, { status: 400 });
  }
  if (!Number.isInteger(bytes) || !bytes || bytes < 1 || bytes > MAX_BYTES) {
    return NextResponse.json({ error: "La imagen debe pesar menos de 5 MB." }, { status: 400 });
  }
  if (!r2Configurado()) {
    // Sin R2: se usa Vercel Blob (gratis) si su almacenamiento está conectado.
    if (process.env.BLOB_READ_WRITE_TOKEN) return NextResponse.json({ proveedor: "blob" });
    return NextResponse.json(
      { error: "La subida de imágenes aún no está configurada. Pega la dirección de la imagen." },
      { status: 503 },
    );
  }

  try {
    const firmada = await firmarSubida({ carpeta: carpeta as Carpeta, tipo, bytes: bytes as number });
    return NextResponse.json(firmada);
  } catch (error) {
    console.error("[r2] no se pudo firmar:", error);
    return NextResponse.json({ error: "No se pudo preparar la subida." }, { status: 500 });
  }
}
