"use server";

import { headers } from "next/headers";
import { registrarPostulacion } from "@/lib/data";
import { enviarCorreo } from "@/lib/email";
import { MENSAJE_LIMITE, registrarIntento, superaLimite } from "@/lib/limite";
import {
  esquemaPostulacion,
  type EstadoFormulario,
} from "@/lib/postulacion";
import { SITE } from "@/lib/site";
import { verificarTurnstile } from "@/lib/turnstile";

function fallo(
  previo: EstadoFormulario,
  extra: Partial<EstadoFormulario>,
): EstadoFormulario {
  return { ok: false, intento: previo.intento + 1, ...extra };
}

export async function enviarPostulacion(
  previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  // 1. Campo trampa: las personas no lo ven; los robots lo llenan.
  //    Se responde "ok" para no darles pistas.
  if (String(formData.get("sitio_web") ?? "") !== "") {
    return { ok: true, intento: previo.intento + 1 };
  }

  // 2. Validación de los datos.
  const bruto = Object.fromEntries(formData.entries());
  const analisis = esquemaPostulacion.safeParse(bruto);
  if (!analisis.success) {
    const errores: Record<string, string> = {};
    for (const problema of analisis.error.issues) {
      const campo = String(problema.path[0] ?? "");
      if (campo && !errores[campo]) errores[campo] = problema.message;
    }
    return fallo(previo, { errores });
  }

  // 3. Antispam (Turnstile).
  const cabeceras = await headers();
  const ip = cabeceras.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (await superaLimite("postulacion", ip)) {
    return fallo(previo, { mensaje: MENSAJE_LIMITE });
  }
  const token = String(formData.get("cf-turnstile-response") ?? "");
  if (!(await verificarTurnstile(token, ip))) {
    return fallo(previo, {
      errores: { turnstile: "No pudimos verificar que eres una persona." },
      mensaje:
        "No pudimos verificar que eres una persona. Espera un momento y vuelve a intentarlo.",
    });
  }

  await registrarIntento("postulacion", ip);

  // 4. Guardar.
  const datos = analisis.data;
  let resultado;
  try {
    resultado = await registrarPostulacion(datos);
  } catch (error) {
    console.error("[postulación] no se pudo guardar:", error);
    return fallo(previo, {
      mensaje:
        "Hubo un problema al guardar tu postulación. Inténtalo otra vez en unos minutos.",
    });
  }

  switch (resultado.estado) {
    case "sin_convocatoria":
      return fallo(previo, {
        mensaje: "La convocatoria ya no está abierta. Sigue nuestras redes para la siguiente.",
      });
    case "area_invalida":
      return fallo(previo, {
        errores: { areaSlug: "Elige un área de la lista." },
      });
    case "duplicada":
      return fallo(previo, {
        mensaje:
          "Ya recibimos una postulación con este correo para esa área en esta convocatoria.",
      });
  }

  // 5. Correo de confirmación. Si falla, la postulación ya está guardada.
  await enviarCorreo({
    para: datos.correo,
    asunto: `Recibimos tu postulación a ${SITE.nombre}`,
    texto: [
      `Hola ${datos.nombres},`,
      "",
      `Recibimos tu postulación al área "${resultado.areaNombre}" (${resultado.convocatoriaNombre}).`,
      "El equipo la revisará y, si avanza, te escribiremos a este correo para coordinar una entrevista.",
      "",
      `— ${SITE.nombre}`,
    ].join("\n"),
  });

  return { ok: true, intento: previo.intento + 1 };
}
