import { diaParaCampo } from "@/lib/lima";

interface Valores {
  nombre: string;
  slug: string;
  descripcion: string | null;
  ventaDesde: Date;
  ventaHasta: Date;
  fechaEntrega: Date | null;
  zonaEntrega: string | null;
  activa: boolean;
}

export function FormCampana({
  accion,
  valores,
}: {
  accion: (formData: FormData) => Promise<void>;
  valores?: Valores;
}) {
  return (
    <form action={accion} className="campo grid max-w-2xl gap-5">
      <div>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" required maxLength={100} defaultValue={valores?.nombre} placeholder="Campaña Día de la Madre" />
      </div>
      <div>
        <label htmlFor="slug">Identificador (opcional)</label>
        <p className="ayuda">Se genera del nombre si lo dejas vacío. También forma el prefijo de los códigos de pedido (ej. CAM-4821).</p>
        <input id="slug" name="slug" maxLength={60} defaultValue={valores?.slug} />
      </div>
      <div>
        <label htmlFor="descripcion">Descripción (opcional)</label>
        <textarea id="descripcion" name="descripcion" rows={3} maxLength={500} defaultValue={valores?.descripcion ?? ""} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="ventaDesde">Venta desde</label>
          <input id="ventaDesde" name="ventaDesde" type="date" required defaultValue={diaParaCampo(valores?.ventaDesde)} />
        </div>
        <div>
          <label htmlFor="ventaHasta">Venta hasta (incluye ese día)</label>
          <input id="ventaHasta" name="ventaHasta" type="date" required defaultValue={diaParaCampo(valores?.ventaHasta)} />
        </div>
        <div>
          <label htmlFor="fechaEntrega">Fecha de entrega (opcional)</label>
          <input id="fechaEntrega" name="fechaEntrega" type="date" defaultValue={diaParaCampo(valores?.fechaEntrega)} />
        </div>
        <div>
          <label htmlFor="zonaEntrega">Zona de entrega (opcional)</label>
          <input id="zonaEntrega" name="zonaEntrega" maxLength={100} defaultValue={valores?.zonaEntrega ?? ""} placeholder="Campus PUCP" />
        </div>
      </div>
      <label className="flex items-center gap-3 font-normal">
        <input type="checkbox" name="activa" defaultChecked={valores?.activa ?? true} className="size-5" />
        Activa (se muestra en la tienda dentro de las fechas de venta)
      </label>
      <button className="boton boton-primario self-start">Guardar campaña</button>
    </form>
  );
}
