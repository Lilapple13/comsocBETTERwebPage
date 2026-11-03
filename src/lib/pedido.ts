// Validación del pedido de la tienda y estado que el servidor devuelve al formulario.
import { z } from "zod";

const opcional = <T extends z.ZodType>(esquema: T) =>
  z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? undefined : v), esquema.optional());

export const esquemaPedido = z.object({
  campanaId: z.string().min(1),
  lineas: z
    .string()
    .transform((v, ctx) => {
      try {
        return JSON.parse(v) as unknown;
      } catch {
        ctx.addIssue({ code: "custom", message: "Tu carrito no es válido." });
        return z.NEVER;
      }
    })
    .pipe(
      z
        .array(
          z.object({
            productoId: z.string().min(1),
            cantidad: z.number().int().min(1).max(20),
          }),
        )
        .min(1, "Elige al menos un producto.")
        .max(30),
    ),
  nombreCliente: z.string().trim().min(1, "Escribe tu nombre.").max(100),
  correo: opcional(z.string().trim().toLowerCase().max(120).pipe(z.email("Escribe un correo válido."))),
  telefono: z
    .string()
    .trim()
    .regex(/^\+?[\d\s-]{7,18}$/, "Escribe un número válido, solo dígitos."),
  ubicacionEntrega: z.string().trim().min(1, "Indica dónde entregamos tu pedido.").max(160),
  dedicatoria: opcional(z.string().trim().max(250, "Máximo 250 caracteres.")),
  notaDigital: opcional(z.string().trim().max(300, "Máximo 300 caracteres.")),
  metodoPago: z.enum(["YAPE", "PLIN", "BCP", "LEMON", "CONTRAENTREGA"], "Elige cómo vas a pagar."),
  consentimiento: z.literal("on", "Debes aceptar para poder pedir."),
});

export type DatosPedido = z.infer<typeof esquemaPedido>;

export interface EstadoPedidoForm {
  ok: boolean;
  mensaje?: string;
  errores?: Record<string, string>;
  intento: number;
  /** Solo cuando ok: lo que se muestra en la pantalla de confirmación. */
  codigo?: string;
  total?: string;
  textoWhatsapp?: string;
  urlWhatsapp?: string | null;
}

export const ESTADO_PEDIDO_INICIAL: EstadoPedidoForm = { ok: false, intento: 0 };
