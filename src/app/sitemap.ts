import type { MetadataRoute } from "next";
import { getNoticias } from "@/lib/data";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const noticias = await getNoticias();

  const estaticas: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1.0 },
    { url: `${base}/noticias`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/eventos`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/tienda`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/postular`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/politica-de-datos`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const rutasNoticias: MetadataRoute.Sitemap = noticias.map((n) => ({
    url: `${base}/noticias/${n.slug}`,
    lastModified: n.publicadaEn ?? undefined,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...estaticas, ...rutasNoticias];
}
