// Datos generales del sitio. Todo lo que está entre corchetes es un marcador:
// reemplázalo por el dato real del capítulo.
export const SITE = {
  nombre: "IEEE ComSoc",
  nombreCorto: "ComSoc",
  universidad: "PUCP",
  descripcion:
    "Comunidad estudiantil que conecta el talento universitario con la industria tecnológica mediante talleres, competencias y conferencias.",
  correo: "comsoc.pucp@ieee.org",
  // Déjala vacía ("") para ocultarla en el pie de página.
  direccion: "",
  // Deja la url vacía ("") para ocultar una red.
  redes: [
    { nombre: "LinkedIn", url: "https://www.linkedin.com/company/ieeecomsocpucp/" },
    { nombre: "Instagram", url: "https://www.instagram.com/comsoc.pucp/" },
    { nombre: "WhatsApp", url: "https://www.whatsapp.com/channel/0029Vb7Ckf71CYoT9EFixM29" },
    { nombre: "TikTok", url: "https://www.tiktok.com/@comsoc.pucp" },
    { nombre: "YouTube", url: "https://www.youtube.com/@IEEEComSocPUCP" },
    { nombre: "Facebook", url: "https://www.facebook.com/comsoc.pucp/" },
  ],
  enlacesExternos: [{ nombre: "Portal PUCP", url: "https://pucp.edu.pe" }],
} as const;

export const NAV = [
  { href: "/#areas", nombre: "Áreas" },
  { href: "/#logros", nombre: "Logros y aliados" },
  { href: "/noticias", nombre: "Noticias" },
  { href: "/eventos", nombre: "Eventos" },
  { href: "/tienda", nombre: "Tienda" },
] as const;

export function esCorreo(valor: string): boolean {
  return valor.includes("@");
}

export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (prod) return `https://${prod.replace(/\/+$/, "")}`;
  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel.replace(/\/+$/, "")}`;
  return "http://localhost:3000";
}
