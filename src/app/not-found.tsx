import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";

export default function NoEncontrada() {
  return (
    <>
      <PageHeader titulo="No encontramos esa página" />
      <section className="py-12 md:py-16">
        <div className="contenedor max-w-[56ch]">
          <p className="text-xl text-hueso/80">
            Puede que el enlace esté mal escrito o que la página ya no exista.
          </p>
          <Link href="/" className="boton boton-primario mt-6">
            Ir al inicio
          </Link>
        </div>
      </section>
    </>
  );
}
