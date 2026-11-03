// Cloudflare Turnstile: antispam de los formularios públicos.
//
// Claves de prueba oficiales (solo en desarrollo, siempre aprueban):
//   sitekey 1x00000000000000000000AA  /  secret 1x0000000000000000000000000000000AA
// En producción hay que definir las claves reales; sin ellas el formulario no
// se muestra y el servidor rechaza los envíos.

const CLAVE_SITIO_PRUEBA = "1x00000000000000000000AA";
const SECRETA_PRUEBA = "1x0000000000000000000000000000000AA";
const URL_VERIFICACION =
  process.env.TURNSTILE_VERIFY_URL ??
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

const enProduccion = () => process.env.NODE_ENV === "production";

/** Clave pública para el navegador, o null si falta en producción. */
export function claveSitio(): string | null {
  const clave = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  if (clave) return clave;
  return enProduccion() ? null : CLAVE_SITIO_PRUEBA;
}

function claveSecreta(): string | null {
  const clave = process.env.TURNSTILE_SECRET_KEY;
  if (clave) return clave;
  return enProduccion() ? null : SECRETA_PRUEBA;
}

/** Verifica el token del navegador con Cloudflare. Ante cualquier duda, falla. */
export async function verificarTurnstile(
  token: string,
  ip?: string,
): Promise<boolean> {
  const secreta = claveSecreta();
  if (!secreta || !token) return false;
  try {
    const cuerpo = new URLSearchParams({ secret: secreta, response: token });
    if (ip) cuerpo.set("remoteip", ip);
    const respuesta = await fetch(URL_VERIFICACION, {
      method: "POST",
      body: cuerpo,
      signal: AbortSignal.timeout(8000),
    });
    if (!respuesta.ok) return false;
    const datos = (await respuesta.json()) as { success?: boolean };
    return datos.success === true;
  } catch {
    return false;
  }
}
