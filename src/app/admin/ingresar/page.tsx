import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth, signIn } from "@/auth";
import { PageHeader } from "@/components/PageHeader";
import { buscarAdmin } from "@/lib/admin";

export const metadata: Metadata = {
  title: "Ingresar",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

const MENSAJES: Record<string, string> = {
  AccessDenied:
    "Esa cuenta de Google no tiene acceso al panel. Usa el correo con el que te dieron de alta.",
};

export default async function Ingresar({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const sesion = await auth();
  if (sesion?.user?.email && (await buscarAdmin(sesion.user.email))) redirect("/admin");

  const configurado = !!(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET && process.env.AUTH_SECRET && process.env.TITULAR_EMAIL);

  return (
    <>
      <PageHeader titulo="Panel del capítulo" texto="Acceso solo para el equipo." />
      <section className="py-12 md:py-16">
        <div className="contenedor max-w-xl">
          {error && (
            <p role="alert" className="mb-6 border-2 border-senal bg-papel p-4 font-bold">
              {MENSAJES[error] ?? "No se pudo iniciar sesión. Inténtalo de nuevo."}
            </p>
          )}
          {configurado ? (
            <form
              action={async () => {
                "use server";
                await signIn("google", { redirectTo: "/admin" });
              }}
            >
              <button className="boton boton-primario">Ingresar con Google</button>
            </form>
          ) : (
            <p className="font-bold">
              Falta configurar el acceso: define AUTH_SECRET, AUTH_GOOGLE_ID,
              AUTH_GOOGLE_SECRET y TITULAR_EMAIL en el archivo .env (ver README).
            </p>
          )}
        </div>
      </section>
    </>
  );
}
