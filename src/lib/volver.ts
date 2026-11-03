import { redirect } from "next/navigation";

// Vuelve a una página del panel con un aviso (?aviso=...) o un error (?error=...).
// Llamar fuera de try/catch: redirect() funciona lanzando una excepción.
export function volver(
  ruta: string,
  mensaje: { aviso?: string; error?: string },
): never {
  const q = new URLSearchParams();
  if (mensaje.aviso) q.set("aviso", mensaje.aviso);
  if (mensaje.error) q.set("error", mensaje.error);
  const sep = ruta.includes("?") ? "&" : "?";
  redirect(`${ruta}${q.size ? sep + q.toString() : ""}`);
}
