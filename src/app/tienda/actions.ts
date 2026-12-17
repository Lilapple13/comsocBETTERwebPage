"use server";

import { headers } from "next/headers";
import { enviarCorreo } from "@/lib/email";
import { MENSAJE_LIMITE, registrarIntento, superaLimite } from "@/lib/limite";
import { formatearSoles } from "@/lib/format";
import { esquemaPedido, type EstadoPedidoForm } from "@/lib/pedido";
import { SITE } from "@/lib/site";
import { crearPedido, urlWhatsapp } from "@/lib/tienda";
import { verificarTurnstile } from "@/lib/turnstile";

function fallo(previo: EstadoPedidoForm, extra: Partial<EstadoPedidoForm>): EstadoPedidoForm {
  return { ok: false, intento: previo.intento + 1, ...extra };
}

export async function enviarPedido(
  previo: EstadoPedidoForm,
  formData: FormData,
): Promise<EstadoPedidoForm> {
  // Campo trampa: los robots lo llenan. Se responde "ok" sin crear nada.
  if (String(formData.get("sitio_web") ?? "") !== "") {
    return { ok: true, intento: previo.intento + 1, codigo: "—", total: "—" };
  }

  const analisis = esquemaPedido.safeParse(Object.fromEntries(formData.entries()));
  if (!analisis.success) {
    const errores: Record<string, string> = {};
    for (const problema of analisis.error.issues) {
      const campo = String(problema.path[0] ?? "");
      if (campo && !errores[campo]) errores[campo] = problema.message;
    }
    return fallo(previo, { errores, mensaje: errores.lineas });
  }

  const cabeceras = await headers();
  const ip = cabeceras.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (await superaLimite("pedido", ip)) {
    return fallo(previo, { mensaje: MENSAJE_LIMITE });
  }
  const token = String(formData.get("cf-turnstile-response") ?? "");
  if (!(await verificarTurnstile(token, ip))) {
    return fallo(previo, {
      errores: { turnstile: "No pudimos verificar que eres una persona." },
      mensaje: "No pudimos verificar que eres una persona. Espera un momento y vuelve a intentarlo.",
    });
  }

  await registrarIntento("pedido", ip);

  let resultado;
  try {
    resultado = await crearPedido(analisis.data);
  } catch (error) {
    console.error("[pedido] no se pudo guardar:", error);
    return fallo(previo, {
      mensaje: "Hubo un problema al guardar tu pedido. Inténtalo otra vez en unos minutos.",
    });
  }
  if (resultado.estado === "error") return fallo(previo, { mensaje: resultado.mensaje });

  if (resultado.correoCliente) {
    await enviarCorreo({
      para: resultado.correoCliente,
      asunto: `Tu pedido ${resultado.codigo} en ${SITE.nombre}`,
      texto: [
        `Hola ${analisis.data.nombreCliente},`,
        "",
        `Recibimos tu pedido ${resultado.codigo} por ${formatearSoles(resultado.total)}.`,
        "Para confirmarlo, escríbenos por WhatsApp con el código del pedido y, si pagas por transferencia o billetera, tu comprobante.",
        "",
        `— ${SITE.nombre}`,
      ].join("\n"),
    });
  }

  return {
    ok: true,
    intento: previo.intento + 1,
    codigo: resultado.codigo,
    total: formatearSoles(resultado.total),
    textoWhatsapp: resultado.texto,
    urlWhatsapp: urlWhatsapp(resultado.texto),
  };
}
