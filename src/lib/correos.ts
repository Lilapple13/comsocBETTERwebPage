// Textos de los correos que se envían a quien postula al cambiar su estado.
import { formatearFecha, formatearHora } from "./format";
import { SITE } from "./site";
import type { EstadoPostulacion } from "./types";

interface Datos {
  nombres: string;
  areaNombre: string;
  convocatoria: string;
  entrevistaEn?: Date | null;
  mensaje?: string;
}

// Devuelve null para los estados que no se notifican (RECIBIDA, EN_REVISION).
export function correoPorEstado(
  estado: EstadoPostulacion,
  d: Datos,
): { asunto: string; texto: string } | null {
  const saludo = `Hola ${d.nombres},`;
  const firma = `— ${SITE.nombre}`;
  const extra = d.mensaje ? ["", d.mensaje] : [];

  if (estado === "ENTREVISTA") {
    const cuando = d.entrevistaEn
      ? `${formatearFecha(d.entrevistaEn)} a las ${formatearHora(d.entrevistaEn)} (hora de Lima)`
      : "una fecha que te confirmaremos";
    return {
      asunto: `Entrevista para ${SITE.nombre}`,
      texto: [
        saludo,
        "",
        `Tu postulación al área "${d.areaNombre}" (${d.convocatoria}) avanzó a la etapa de entrevista.`,
        `Te esperamos el ${cuando}.`,
        ...extra,
        "",
        "Si no puedes asistir, responde a este correo.",
        "",
        firma,
      ].join("\n"),
    };
  }
  if (estado === "ACEPTADA") {
    return {
      asunto: `¡Bienvenido a ${SITE.nombre}!`,
      texto: [
        saludo,
        "",
        `Tu postulación al área "${d.areaNombre}" (${d.convocatoria}) fue aceptada. ¡Nos alegra que te unas!`,
        ...extra,
        "",
        "Pronto te escribiremos con los siguientes pasos.",
        "",
        firma,
      ].join("\n"),
    };
  }
  if (estado === "DECLINADA") {
    return {
      asunto: `Resultado de tu postulación a ${SITE.nombre}`,
      texto: [
        saludo,
        "",
        `Gracias por postular al área "${d.areaNombre}" (${d.convocatoria}). Esta vez no podremos continuar con tu postulación.`,
        ...extra,
        "",
        "Te animamos a postular de nuevo en la próxima convocatoria.",
        "",
        firma,
      ].join("\n"),
    };
  }
  return null;
}
