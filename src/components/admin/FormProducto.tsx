interface Valores {
  campanaId: string;
  nombre: string;
  slug: string;
  descripcion: string;
  tipo: "PRINCIPAL" | "EXTRA";
  precio: { toString(): string };
  imagenUrl: string | null;
  stock: number | null;
  requiereFoto: boolean;
  orden: number;
  activo: boolean;
}

export function FormProducto({
  accion,
  campanas,
  valores,
  campanaInicial,
}: {
  accion: (formData: FormData) => Promise<void>;
  campanas: { id: string; nombre: string }[];
  valores?: Valores;
  campanaInicial?: string;
}) {
  return (
    <form action={accion} className="campo grid max-w-2xl gap-5">
      <div>
        <label htmlFor="campanaId">Campaña</label>
        <select id="campanaId" name="campanaId" required defaultValue={valores?.campanaId ?? campanaInicial ?? ""}>
          <option value="" disabled>Elige una campaña</option>
          {campanas.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" name="nombre" required maxLength={100} defaultValue={valores?.nombre} />
      </div>
      <div>
        <label htmlFor="slug">Identificador (opcional)</label>
        <input id="slug" name="slug" maxLength={60} defaultValue={valores?.slug} />
      </div>
      <div>
        <label htmlFor="descripcion">Descripción</label>
        <textarea id="descripcion" name="descripcion" required rows={3} maxLength={500} defaultValue={valores?.descripcion} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="tipo">Tipo</label>
          <p className="ayuda">Principal: se elige primero. Extra: complemento.</p>
          <select id="tipo" name="tipo" defaultValue={valores?.tipo ?? "PRINCIPAL"}>
            <option value="PRINCIPAL">Principal</option>
            <option value="EXTRA">Extra</option>
          </select>
        </div>
        <div>
          <label htmlFor="precio">Precio (S/)</label>
          <p className="ayuda">Ej. 25 o 25.50</p>
          <input id="precio" name="precio" inputMode="decimal" required defaultValue={valores ? valores.precio.toString() : ""} />
        </div>
        <div>
          <label htmlFor="stock">Stock (opcional)</label>
          <p className="ayuda">Vacío = sin límite.</p>
          <input id="stock" name="stock" type="number" min={0} defaultValue={valores?.stock ?? ""} />
        </div>
        <div>
          <label htmlFor="orden">Orden</label>
          <p className="ayuda">Menor número, primero.</p>
          <input id="orden" name="orden" type="number" defaultValue={valores?.orden ?? 0} />
        </div>
      </div>
      <div>
        <label htmlFor="imagenUrl">Imagen (dirección https, opcional)</label>
        <input id="imagenUrl" name="imagenUrl" type="url" defaultValue={valores?.imagenUrl ?? ""} />
      </div>
      <label className="flex items-center gap-3 font-normal">
        <input type="checkbox" name="requiereFoto" defaultChecked={valores?.requiereFoto ?? false} className="size-5" />
        Pide una foto de referencia (el cliente la envía por WhatsApp)
      </label>
      <label className="flex items-center gap-3 font-normal">
        <input type="checkbox" name="activo" defaultChecked={valores?.activo ?? true} className="size-5" />
        Activo (visible en la tienda)
      </label>
      <button className="boton boton-primario self-start">Guardar producto</button>
    </form>
  );
}
