// Envío de correos con Resend (API HTTP, sin dependencias).
//
// Variables:
//   RESEND_API_KEY  clave de Resend (empieza con "re_")
//   RESEND_FROM     remitente, ej. "Capítulo <hola@mail.tudominio.com>"
//
// Sin dominio verificado, Resend solo permite escribir al correo de la cuenta
// (remitente "onboarding@resend.dev"). Por eso un fallo de correo nunca debe
// romper el flujo: se registra y se sigue.

interface Correo {
  para: string;
  asunto: string;
  texto: string;
}

export async function enviarCorreo({ para, asunto, texto }: Correo): Promise<boolean> {
  const clave = process.env.RESEND_API_KEY;
  if (!clave) {
    console.log(`[correo no enviado: falta RESEND_API_KEY] a ${para}: ${asunto}`);
    return false;
  }
  try {
    const respuesta = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${clave}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM ?? "Capítulo <onboarding@resend.dev>",
        to: [para],
        subject: asunto,
        text: texto,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!respuesta.ok) {
      console.error(`[correo] Resend respondió ${respuesta.status}:`, await respuesta.text());
      return false;
    }
    return true;
  } catch (error) {
    console.error("[correo] no se pudo enviar:", error);
    return false;
  }
}
