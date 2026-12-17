import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { buscarAdmin, type Permiso } from "@/lib/admin";
import { CARPETAS, MAX_BYTES, TIPOS_IMAGEN } from "@/lib/r2";

// Subida de imágenes a Vercel Blob (opción gratuita, sin tarjeta, ideal para la
// demo). El navegador sube el archivo directo a Blob con un permiso temporal
// que se genera aquí, solo para administradores con permiso sobre la sección.
export async function POST(req: Request) {
  const body = (await req.json()) as HandleUploadBody;
  try {
    const respuesta = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const sesion = await auth();
        const admin = sesion?.user?.email ? await buscarAdmin(sesion.user.email) : null;
        if (!admin) throw new Error("Inicia sesión de nuevo.");

        let carpeta = "";
        try {
          carpeta = String(JSON.parse(clientPayload ?? "{}").carpeta ?? "");
        } catch {}
        if (!(CARPETAS as readonly string[]).includes(carpeta) || !pathname.startsWith(`${carpeta}/`)) {
          throw new Error("Carpeta inválida.");
        }
        const permiso: Permiso = carpeta === "productos" ? "TIENDA" : "CONTENIDO";
        if (!admin.permisos.includes(permiso)) throw new Error("No tienes permiso para subir aquí.");

        return {
          allowedContentTypes: Object.keys(TIPOS_IMAGEN),
          maximumSizeInBytes: MAX_BYTES,
          addRandomSuffix: true,
        };
      },
    });
    return NextResponse.json(respuesta);
  } catch (error) {
    console.error("[blob] subida rechazada:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "No se pudo subir." },
      { status: 400 },
    );
  }
}
