// Marcador de sección: etiqueta entre corchetes a la izquierda e índice "B 01"
// a la derecha, como sello de documento.
export function Marca({ n, texto }: { n: number; texto: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="etiqueta">{texto}</span>
      <span className="etiqueta" aria-hidden="true">
        {`B ${String(n).padStart(2, "0")}`}
      </span>
    </div>
  );
}
