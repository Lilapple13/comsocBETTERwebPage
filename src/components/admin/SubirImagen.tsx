"use client";

import { upload } from "@vercel/blob/client";
import { useId, useRef, useState } from "react";

// Campo de imagen del panel: sube el archivo a R2 y guarda su dirección en el
// campo de texto (que es lo que recibe el formulario). También se puede pegar
// una dirección a mano.
export function SubirImagen({
  nombre,
  etiqueta,
  carpeta,
  valorInicial,
}: {
  nombre: string;
  etiqueta: string;
  carpeta: "noticias" | "eventos" | "productos";
  valorInicial?: string | null;
}) {
  const id = useId();
  const [url, setUrl] = useState(valorInicial ?? "");
  const [estado, setEstado] = useState<"" | "subiendo" | "listo" | "error">("");
  const [mensaje, setMensaje] = useState("");
  const archivo = useRef<HTMLInputElement>(null);

  async function subir(f: File) {
    setEstado("subiendo");
    setMensaje("Subiendo…");
    try {
      const r = await fetch("/api/admin/subir", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ carpeta, tipo: f.type, bytes: f.size }),
      });
      const datos = await r.json();
      if (!r.ok) throw new Error(datos.error ?? "No se pudo subir.");
      if (datos.proveedor === "blob") {
        // Vercel Blob (opción gratuita de la demo)
        const ext = f.type === "image/png" ? "png" : f.type === "image/webp" ? "webp" : "jpg";
        const blob = await upload(`${carpeta}/${Date.now()}.${ext}`, f, {
          access: "public",
          handleUploadUrl: "/api/admin/subir-blob",
          clientPayload: JSON.stringify({ carpeta }),
        });
        setUrl(blob.url);
      } else {
        // Cloudflare R2 (producción)
        const put = await fetch(datos.urlSubida, {
          method: "PUT",
          headers: { "Content-Type": f.type },
          body: f,
        });
        if (!put.ok) throw new Error("El almacenamiento rechazó la imagen.");
        setUrl(datos.urlPublica);
      }
      setEstado("listo");
      setMensaje("Imagen subida. Guarda el formulario para aplicarla.");
    } catch (e) {
      setEstado("error");
      setMensaje(e instanceof Error ? e.message : "No se pudo subir.");
    } finally {
      if (archivo.current) archivo.current.value = "";
    }
  }

  return (
    <div>
      <label htmlFor={id}>{etiqueta}</label>
      <p className="ayuda">WebP, JPG o PNG, máximo 5 MB. Sube un archivo o pega una dirección.</p>
      <input id={id} name={nombre} value={url} onChange={(e) => setUrl(e.target.value)} />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <input
          ref={archivo}
          type="file"
          accept="image/webp,image/jpeg,image/png"
          className="sr-only"
          id={`${id}-archivo`}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void subir(f);
          }}
        />
        <label
          htmlFor={`${id}-archivo`}
          className="boton boton-borde mb-0 cursor-pointer"
          aria-disabled={estado === "subiendo"}
        >
          {estado === "subiendo" ? "Subiendo…" : "Subir imagen"}
        </label>
        {url && (
          <button type="button" className="enlace" onClick={() => { setUrl(""); setEstado(""); setMensaje(""); }}>
            Quitar
          </button>
        )}
        <span role={estado === "error" ? "alert" : "status"} className={estado === "error" ? "error-campo mt-0" : "ayuda mb-0"}>
          {mensaje}
        </span>
      </div>
      {url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="Vista previa" className="mt-3 max-h-48 w-auto border border-linea-fuerte object-cover" />
      )}
    </div>
  );
}
