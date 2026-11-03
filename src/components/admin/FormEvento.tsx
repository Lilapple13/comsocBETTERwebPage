import { haciaLima } from "@/lib/lima";
import {
  AUDIENCIAS,
  MODALIDADES,
  TIPOS_EVENTO,
  type AudienciaEvento,
  type ModalidadEvento,
  type TipoEvento,
} from "@/lib/types";

interface Valores {
  titulo: string;
  slug: string;
  descripcion: string;
  tipo: TipoEvento;
  lugar: string | null;
  modalidad: ModalidadEvento | null;
  audiencia: AudienciaEvento | null;
  inicio: Date;
  fin: Date | null;
  fechaTexto: string | null;
  imagenUrl: string | null;
  enlaceExterno: string | null;
  estado: "BORRADOR" | "PUBLICADA";
}

export function FormEvento({
  accion,
  valores,
}: {
  accion: (formData: FormData) => Promise<void>;
  valores?: Valores;
}) {
  return (
    <form action={accion} className="campo grid max-w-3xl gap-5">
      <div>
        <label htmlFor="titulo">Título</label>
        <input id="titulo" name="titulo" required maxLength={140} defaultValue={valores?.titulo} />
      </div>
      <div>
        <label htmlFor="slug">Identificador en la dirección (opcional)</label>
        <p className="ayuda">Se genera del título si lo dejas vacío.</p>
        <input id="slug" name="slug" maxLength={80} defaultValue={valores?.slug} />
      </div>
      <div>
        <label htmlFor="descripcion">Descripción</label>
        <textarea id="descripcion" name="descripcion" required rows={6} maxLength={5000} defaultValue={valores?.descripcion} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="tipo">Tipo</label>
          <select id="tipo" name="tipo" defaultValue={valores?.tipo ?? "WORKSHOP"}>
            {(Object.keys(TIPOS_EVENTO) as TipoEvento[]).map((t) => (
              <option key={t} value={t}>{TIPOS_EVENTO[t]}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="lugar">Lugar (opcional)</label>
          <input id="lugar" name="lugar" maxLength={120} defaultValue={valores?.lugar ?? ""} />
        </div>
        <div>
          <label htmlFor="modalidad">Modalidad (opcional)</label>
          <select id="modalidad" name="modalidad" defaultValue={valores?.modalidad ?? ""}>
            <option value="">Sin indicar</option>
            {(Object.keys(MODALIDADES) as ModalidadEvento[]).map((m) => (
              <option key={m} value={m}>{MODALIDADES[m]}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="audiencia">Dirigido a (opcional)</label>
          <select id="audiencia" name="audiencia" defaultValue={valores?.audiencia ?? ""}>
            <option value="">Sin indicar</option>
            {(Object.keys(AUDIENCIAS) as AudienciaEvento[]).map((a) => (
              <option key={a} value={a}>{AUDIENCIAS[a]}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="inicio">Empieza (hora de Lima)</label>
          <input id="inicio" name="inicio" type="datetime-local" required defaultValue={haciaLima(valores?.inicio)} />
        </div>
        <div>
          <label htmlFor="fin">Termina (opcional)</label>
          <input id="fin" name="fin" type="datetime-local" defaultValue={haciaLima(valores?.fin)} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="fechaTexto">Fecha en texto (opcional)</label>
          <p className="ayuda">
            Si aún no hay día exacto, escribe por ejemplo &quot;Mayo&quot;: se mostrará en lugar de la fecha.
            Si no hay hora, deja la hora en 12:00 a. m. (00:00) y no se mostrará.
          </p>
          <input id="fechaTexto" name="fechaTexto" maxLength={40} defaultValue={valores?.fechaTexto ?? ""} />
        </div>
      </div>
      <div>
        <label htmlFor="enlaceExterno">Enlace de inscripción u otra página (https, opcional)</label>
        <input id="enlaceExterno" name="enlaceExterno" type="url" defaultValue={valores?.enlaceExterno ?? ""} />
      </div>
      <div>
        <label htmlFor="imagenUrl">Imagen (https:// o ruta del sitio, opcional)</label>
        <input id="imagenUrl" name="imagenUrl" defaultValue={valores?.imagenUrl ?? ""} />
      </div>
      <div>
        <label htmlFor="estado">Estado</label>
        <select id="estado" name="estado" defaultValue={valores?.estado ?? "BORRADOR"}>
          <option value="BORRADOR">Borrador (no se ve en el sitio)</option>
          <option value="PUBLICADA">Publicado</option>
        </select>
      </div>
      <button className="boton boton-primario self-start">Guardar evento</button>
    </form>
  );
}
