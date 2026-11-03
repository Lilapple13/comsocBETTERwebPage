import { formatearFecha, isoFecha } from "@/lib/format";
import type { Convocatoria } from "@/lib/types";

export function EstadoConvocatoria({
  convocatoria,
  className = "",
}: {
  convocatoria: Convocatoria | null;
  className?: string;
}) {
  if (convocatoria) {
    return (
      <p className={className}>
        <strong>{convocatoria.nombre} está abierta.</strong> Recibimos
        postulaciones hasta el{" "}
        <time dateTime={isoFecha(convocatoria.cierraEn)}>
          {formatearFecha(convocatoria.cierraEn)}
        </time>
        .
      </p>
    );
  }
  return (
    <p className={className}>
      No hay una convocatoria abierta por ahora. Sigue nuestras redes para
      enterarte de la siguiente.
    </p>
  );
}
