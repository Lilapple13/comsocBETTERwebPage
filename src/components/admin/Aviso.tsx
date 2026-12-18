const AVISOS: Record<string, string> = {
  guardado: "Cambios guardados.",
  creado: "Creado correctamente.",
  archivado: "Archivado (ocultado del sitio).",
  eliminado: "Eliminado correctamente.",
  "sin-permiso": "No tienes permiso para esa sección.",
};

// Muestra el resultado de la última acción (viene en la URL).
export function Aviso({ aviso, error }: { aviso?: string; error?: string }) {
  if (error) {
    return (
      <p role="alert" className="mb-6 border-2 border-senal bg-papel p-4 font-bold">
        {error}
      </p>
    );
  }
  if (aviso && AVISOS[aviso]) {
    return (
      <p role="status" className="mb-6 border border-linea-fuerte bg-papel p-4 font-bold">
        {AVISOS[aviso]}
      </p>
    );
  }
  return null;
}
