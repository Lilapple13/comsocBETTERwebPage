import { CATEGORIAS, type CategoriaNoticia } from "@/lib/types";

interface Valores {
  titulo: string;
  slug: string;
  resumen: string;
  contenidoMd: string;
  categoria: CategoriaNoticia;
  autor: string;
  portadaUrl: string | null;
  hashtags: string[];
  estado: "BORRADOR" | "PUBLICADA";
}

export function FormNoticia({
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
        <p className="ayuda">Se genera del título si lo dejas vacío. Cambiarlo rompe los enlaces ya compartidos.</p>
        <input id="slug" name="slug" maxLength={80} defaultValue={valores?.slug} />
      </div>
      <div>
        <label htmlFor="resumen">Resumen</label>
        <p className="ayuda">Aparece en las listas. Máximo 300 caracteres.</p>
        <textarea id="resumen" name="resumen" required rows={3} maxLength={300} defaultValue={valores?.resumen} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="categoria">Categoría</label>
          <select id="categoria" name="categoria" defaultValue={valores?.categoria ?? "COMUNIDAD"}>
            {(Object.keys(CATEGORIAS) as CategoriaNoticia[]).map((c) => (
              <option key={c} value={c}>{CATEGORIAS[c]}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="autor">Autor</label>
          <input id="autor" name="autor" required maxLength={80} defaultValue={valores?.autor} placeholder="Comité de Comunidad" />
        </div>
      </div>
      <div>
        <label htmlFor="contenidoMd">Contenido (Markdown)</label>
        <p className="ayuda">Usa ## para subtítulos, **negrita**, - para listas y &gt; para citas.</p>
        <textarea id="contenidoMd" name="contenidoMd" required rows={16} defaultValue={valores?.contenidoMd} className="font-mono" />
      </div>
      <div>
        <label htmlFor="portadaUrl">Imagen de portada (dirección https, opcional)</label>
        <input id="portadaUrl" name="portadaUrl" type="url" defaultValue={valores?.portadaUrl ?? ""} />
      </div>
      <div>
        <label htmlFor="hashtags">Hashtags (separados por comas o espacios)</label>
        <input id="hashtags" name="hashtags" maxLength={200} defaultValue={valores?.hashtags.join(", ")} />
      </div>
      <div>
        <label htmlFor="estado">Estado</label>
        <select id="estado" name="estado" defaultValue={valores?.estado ?? "BORRADOR"}>
          <option value="BORRADOR">Borrador (no se ve en el sitio)</option>
          <option value="PUBLICADA">Publicada</option>
        </select>
      </div>
      <button className="boton boton-primario self-start">Guardar noticia</button>
    </form>
  );
}
