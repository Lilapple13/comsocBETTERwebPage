import type { Metadata } from "next";
import Link from "next/link";
import { Aviso } from "@/components/admin/Aviso";
import { FormNoticia } from "@/components/admin/FormNoticia";
import { requerirAdmin } from "@/lib/admin";
import { guardarNoticia } from "../actions";

export const metadata: Metadata = { title: "Nueva noticia" };

export default async function NuevaNoticia({
  searchParams,
}: {
  searchParams: Promise<{ aviso?: string; error?: string }>;
}) {
  await requerirAdmin("CONTENIDO");
  const { aviso, error } = await searchParams;
  return (
    <>
      <Link href="/admin/noticias" className="enlace font-bold">← Noticias</Link>
      <h1 className="titulo mt-4 mb-8">Nueva noticia</h1>
      <Aviso aviso={aviso} error={error} />
      <FormNoticia accion={guardarNoticia.bind(null, null)} />
    </>
  );
}
