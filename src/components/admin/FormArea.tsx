interface Valores {
  nombre: string;
  slug: string;
  descripcion: string | null;
  orden: number;
  activa: boolean;
}

export function FormArea({
  accion,
  valores,
}: {
  accion: (formData: FormData) => Promise<void>;
  valores?: Valores;
}) {
  return (
    <form action={accion} className="campo grid max-w-3xl gap-5">
      <div>
        <label htmlFor="nombre">Nombre del área</label>
        <input id="nombre" name="nombre" required maxLength={80} defaultValue={valores?.nombre} />
      </div>
      <div>
        <label htmlFor="descripcion">Descripción</label>
        <p className="ayuda">Aparece en la página de inicio y en el formulario de postulación. Máximo 600 caracteres.</p>
        <textarea id="descripcion" name="descripcion" rows={5} maxLength={600} defaultValue={valores?.descripcion ?? ""} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="orden">Orden</label>
          <p className="ayuda">Menor número, primero.</p>
          <input id="orden" name="orden" type="number" min={0} max={999} defaultValue={valores?.orden ?? 0} />
        </div>
        <div>
          <label htmlFor="slug">Identificador en la dirección (opcional)</label>
          <p className="ayuda">Se genera del nombre si lo dejas vacío. Cambiarlo rompe los enlaces ya compartidos.</p>
          <input id="slug" name="slug" maxLength={60} defaultValue={valores?.slug} />
        </div>
      </div>
      <label className="flex items-center gap-3 font-normal">
        <input type="checkbox" name="activa" defaultChecked={valores?.activa ?? true} className="size-5" />
        Área visible (si la desmarcas, se oculta del sitio y del formulario, pero se conservan sus postulaciones)
      </label>
      <button className="boton boton-primario self-start">Guardar área</button>
    </form>
  );
}
