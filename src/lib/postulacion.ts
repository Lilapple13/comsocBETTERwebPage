// Validación del formulario de postulación. Se usa en el servidor (la que
// manda) y sus tipos se comparten con el formulario del navegador.
import { z } from "zod";

// Qué campos van en cada paso del formulario (para saltar al paso con error).
export const CAMPOS_POR_PASO: Record<1 | 2 | 3, string[]> = {
  1: ["nombres", "apellidoPaterno", "apellidoMaterno", "correo", "telefono"],
  2: ["universidad", "carrera", "ciclo", "codigoAlumno"],
  3: ["areaSlug", "motivacion", "consentimiento", "turnstile"],
};

export function pasoDelCampo(campo: string): 1 | 2 | 3 {
  if (CAMPOS_POR_PASO[1].includes(campo)) return 1;
  if (CAMPOS_POR_PASO[2].includes(campo)) return 2;
  return 3;
}

const texto = (campo: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `Escribe ${campo}.`)
    .max(max, `Máximo ${max} caracteres.`);

const opcional = <T extends z.ZodType>(esquema: T) =>
  z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? undefined : v), esquema.optional());

export const esquemaPostulacion = z.object({
  nombres: texto("tus nombres", 80),
  apellidoPaterno: texto("tu apellido paterno", 60),
  apellidoMaterno: texto("tu apellido materno", 60),
  correo: z
    .string()
    .trim()
    .toLowerCase()
    .max(120, "Máximo 120 caracteres.")
    .pipe(z.email("Escribe un correo válido.")),
  telefono: opcional(
    z
      .string()
      .trim()
      .regex(/^[+\d][\d\s-]{5,19}$/, "Escribe un número válido, solo dígitos."),
  ),
  universidad: texto("tu universidad", 100),
  carrera: texto("tu carrera", 100),
  ciclo: opcional(
    z.coerce
      .number("Escribe un número del 1 al 14.")
      .int("Escribe un número del 1 al 14.")
      .min(1, "Escribe un número del 1 al 14.")
      .max(14, "Escribe un número del 1 al 14."),
  ),
  codigoAlumno: opcional(
    z
      .string()
      .trim()
      .regex(/^[a-zA-Z]?\d{6,10}$/, "Revisa tu código: solo dígitos, sin espacios."),
  ),
  areaSlug: z.string().trim().min(1, "Elige un área."),
  motivacion: z
    .string()
    .trim()
    .min(50, "Cuéntanos un poco más: mínimo 50 caracteres.")
    .max(1500, "Máximo 1500 caracteres."),
  consentimiento: z.literal("on", "Debes aceptar para poder postular."),
});

export type DatosPostulacion = z.infer<typeof esquemaPostulacion>;

// Resultado que el servidor devuelve al formulario.
export interface EstadoFormulario {
  ok: boolean;
  /** Mensaje general (error de antispam, convocatoria cerrada, etc.). */
  mensaje?: string;
  /** Error por campo. */
  errores?: Record<string, string>;
  /** Se incrementa en cada respuesta, para reaccionar a respuestas nuevas. */
  intento: number;
}

export const ESTADO_INICIAL: EstadoFormulario = { ok: false, intento: 0 };
