"use client";

import { startTransition, useActionState, useEffect, useMemo, useRef, useState } from "react";
import { enviarPedido } from "@/app/tienda/actions";
import { Turnstile } from "./Turnstile";
import { formatearSoles } from "@/lib/format";
import { ESTADO_PEDIDO_INICIAL, type EstadoPedidoForm } from "@/lib/pedido";
import { METODOS_PAGO, type CampanaTienda, type MetodoPago, type ProductoTienda } from "@/lib/types";

const MAX_POR_PRODUCTO = 20;

function Cantidad({
  producto,
  valor,
  onCambiar,
}: {
  producto: ProductoTienda;
  valor: number;
  onCambiar: (n: number) => void;
}) {
  const tope = Math.min(MAX_POR_PRODUCTO, producto.disponible ?? MAX_POR_PRODUCTO);
  return (
    <div className="flex items-center gap-2" role="group" aria-label={`Cantidad de ${producto.nombre}`}>
      <button type="button" className="boton boton-borde min-h-11! w-11! px-0!" aria-label={`Quitar una unidad de ${producto.nombre}`}
        onClick={() => onCambiar(Math.max(0, valor - 1))} disabled={valor === 0}>−</button>
      <output className="nombre w-8 text-center text-xl" aria-live="polite">{valor}</output>
      <button type="button" className="boton boton-borde min-h-11! w-11! px-0!" aria-label={`Agregar una unidad de ${producto.nombre}`}
        onClick={() => onCambiar(Math.min(tope, valor + 1))} disabled={valor >= tope}>+</button>
    </div>
  );
}

function Campo({ nombre, etiqueta, error, ayuda, children }: {
  nombre: string; etiqueta: string; error?: string; ayuda?: string; children: React.ReactNode;
}) {
  return (
    <div className="campo">
      <label htmlFor={nombre}>{etiqueta}</label>
      {ayuda && <p id={`${nombre}-ayuda`} className="ayuda">{ayuda}</p>}
      {children}
      {error && <p id={`${nombre}-error`} className="error-campo">{error}</p>}
    </div>
  );
}

export function TiendaCliente({ campana, claveSitio }: { campana: CampanaTienda; claveSitio: string }) {
  const [estado, accion, enviando] = useActionState<EstadoPedidoForm, FormData>(enviarPedido, ESTADO_PEDIDO_INICIAL);
  const [cantidades, setCantidades] = useState<Record<string, number>>({});
  const [copiado, setCopiado] = useState(false);
  const resumen = useRef<HTMLDivElement>(null);

  const lineas = useMemo(
    () =>
      campana.productos
        .filter((p) => (cantidades[p.id] ?? 0) > 0)
        .map((p) => ({ producto: p, cantidad: cantidades[p.id] })),
    [campana.productos, cantidades],
  );
  const total = lineas.reduce((s, l) => s + Math.round(l.producto.precio * 100) * l.cantidad, 0) / 100;
  const hayPrincipal = lineas.some((l) => l.producto.tipo === "PRINCIPAL");
  const pideFoto = lineas.some((l) => l.producto.requiereFoto);
  const errores = estado.errores ?? {};

  useEffect(() => {
    if (estado.intento > 0) resumen.current?.focus();
  }, [estado.intento]);

  const cambiar = (id: string, n: number) => setCantidades((c) => ({ ...c, [id]: n }));
  const invalido = (c: string) => (errores[c] ? true : undefined);
  const describe = (c: string) => (errores[c] ? `${c}-error` : undefined);

  function alEnviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    startTransition(() => accion(datos));
  }

  async function copiar(texto: string) {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  }

  if (estado.ok) {
    return (
      <div ref={resumen} tabIndex={-1} role="status" className="border border-linea-fuerte bg-papel p-6 md:p-8">
        <h2 className="titulo">Pedido {estado.codigo}</h2>
        <p className="mt-3 text-xl">Total: <strong>{estado.total}</strong></p>
        <p className="mt-4 max-w-[56ch] text-tinta/80">
          Tu pedido quedó registrado, pero <strong>aún no está confirmado</strong>. Para
          confirmarlo, envíanos este mensaje por WhatsApp
          {pideFoto ? " junto con la foto de referencia" : ""} y, si no pagas contraentrega, tu comprobante de pago.
        </p>
        {estado.textoWhatsapp && (
          <pre className="mt-5 whitespace-pre-wrap border border-linea bg-hielo p-4 font-sans text-base">{estado.textoWhatsapp}</pre>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          {estado.urlWhatsapp ? (
            <a href={estado.urlWhatsapp} target="_blank" rel="noopener noreferrer" className="boton boton-primario">
              Enviar por WhatsApp
            </a>
          ) : (
            <p className="font-bold">Copia el mensaje y envíalo al WhatsApp del capítulo.</p>
          )}
          {estado.textoWhatsapp && (
            <button type="button" className="boton boton-borde" onClick={() => copiar(estado.textoWhatsapp!)}>
              {copiado ? "Copiado" : "Copiar mensaje"}
            </button>
          )}
        </div>
        <p className="mt-5 text-sm text-tinta/80">Guarda tu código <strong>{estado.codigo}</strong>: lo usamos para identificar tu pedido.</p>
      </div>
    );
  }

  const grupos: { titulo: string; productos: ProductoTienda[] }[] = [
    { titulo: "1. Elige tu producto", productos: campana.productos.filter((p) => p.tipo === "PRINCIPAL") },
    { titulo: "Extras (opcional)", productos: campana.productos.filter((p) => p.tipo === "EXTRA") },
  ];

  return (
    <form onSubmit={alEnviar} aria-label={`Pedido, ${campana.nombre}`}>
      <input type="hidden" name="campanaId" value={campana.id} />
      <input type="hidden" name="lineas" value={JSON.stringify(lineas.map((l) => ({ productoId: l.producto.id, cantidad: l.cantidad })))} />

      {(estado.mensaje || Object.keys(errores).length > 0) && (
        <div ref={resumen} tabIndex={-1} role="alert" className="mb-8 border-2 border-senal bg-papel p-4">
          <p className="font-bold">{estado.mensaje ?? "Revisa los campos marcados."}</p>
        </div>
      )}

      {grupos.map((g) =>
        g.productos.length === 0 ? null : (
          <section key={g.titulo} className="mb-12">
            <h2 className="nombre text-2xl">{g.titulo}</h2>
            <ul className="mt-4 border-t border-linea-fuerte">
              {g.productos.map((p) => {
                const agotado = p.disponible !== null && p.disponible <= 0;
                return (
                  <li key={p.id} className="grid gap-4 border-b border-linea py-5 sm:grid-cols-[6rem_1fr_auto] sm:items-center">
                    {p.imagenUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.imagenUrl} alt="" loading="lazy" className="aspect-square w-24 border border-linea-fuerte object-cover" />
                    ) : (
                      <div aria-hidden="true" className="hidden aspect-square w-24 bg-hielo sm:block" />
                    )}
                    <div>
                      <h3 className="nombre text-xl">{p.nombre}</h3>
                      <p className="mt-1 max-w-[52ch] text-tinta/80">{p.descripcion}</p>
                      <p className="mt-2 font-bold">
                        {formatearSoles(p.precio)}
                        {p.disponible !== null && !agotado && p.disponible <= 5 && <span className="ml-3 text-sm">Quedan {p.disponible}</span>}
                      </p>
                    </div>
                    {agotado ? (
                      <p className="font-bold">Agotado</p>
                    ) : (
                      <Cantidad producto={p} valor={cantidades[p.id] ?? 0} onCambiar={(n) => cambiar(p.id, n)} />
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ),
      )}

      <section className="mb-12 border border-linea-fuerte bg-hielo p-5 md:p-6" aria-live="polite">
        <h2 className="nombre text-2xl">Tu pedido</h2>
        {lineas.length === 0 ? (
          <p className="mt-2 text-tinta/80">Todavía no elegiste nada.</p>
        ) : (
          <>
            <ul className="mt-3">
              {lineas.map((l) => (
                <li key={l.producto.id} className="flex justify-between gap-4 border-b border-linea py-2">
                  <span>{l.cantidad} × {l.producto.nombre}</span>
                  <span className="font-bold">{formatearSoles(l.producto.precio * l.cantidad)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 flex justify-between text-xl"><span>Total</span><strong>{formatearSoles(total)}</strong></p>
            {!hayPrincipal && <p className="mt-2 font-bold">Elige al menos un producto principal.</p>}
            {pideFoto && <p className="mt-2 text-sm">Uno de tus productos pide una foto de referencia: la envías por WhatsApp al confirmar.</p>}
          </>
        )}
      </section>

      <section className="grid gap-5 sm:grid-cols-2">
        <h2 className="nombre text-2xl sm:col-span-2">2. Tus datos</h2>
        <Campo nombre="nombreCliente" etiqueta="Tu nombre" error={errores.nombreCliente}>
          <input id="nombreCliente" name="nombreCliente" required maxLength={100} autoComplete="name" aria-invalid={invalido("nombreCliente")} aria-describedby={describe("nombreCliente")} />
        </Campo>
        <Campo nombre="telefono" etiqueta="Teléfono / WhatsApp" error={errores.telefono}>
          <input id="telefono" name="telefono" type="tel" required maxLength={18} autoComplete="tel" aria-invalid={invalido("telefono")} aria-describedby={describe("telefono")} />
        </Campo>
        <Campo nombre="correo" etiqueta="Correo (opcional)" ayuda="Si lo escribes, te enviamos el código del pedido." error={errores.correo}>
          <input id="correo" name="correo" type="email" maxLength={120} autoComplete="email" aria-invalid={invalido("correo")} aria-describedby={[errores.correo ? "correo-error" : "", "correo-ayuda"].filter(Boolean).join(" ")} />
        </Campo>
        <Campo
          nombre="ubicacionEntrega"
          etiqueta="¿Dónde entregamos?"
          ayuda={[campana.zonaEntrega, campana.fechaEntrega ? `Entrega: ${new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "long", timeZone: "America/Lima" }).format(campana.fechaEntrega)}` : null].filter(Boolean).join(" · ") || undefined}
          error={errores.ubicacionEntrega}
        >
          <input id="ubicacionEntrega" name="ubicacionEntrega" required maxLength={160} aria-invalid={invalido("ubicacionEntrega")} aria-describedby={[errores.ubicacionEntrega ? "ubicacionEntrega-error" : "", campana.zonaEntrega || campana.fechaEntrega ? "ubicacionEntrega-ayuda" : ""].filter(Boolean).join(" ") || undefined} />
        </Campo>
        <div className="sm:col-span-2">
          <Campo nombre="dedicatoria" etiqueta="Dedicatoria (opcional)" error={errores.dedicatoria}>
            <textarea id="dedicatoria" name="dedicatoria" rows={3} maxLength={250} aria-invalid={invalido("dedicatoria")} aria-describedby={describe("dedicatoria")} />
          </Campo>
        </div>
        <div className="sm:col-span-2">
          <Campo nombre="notaDigital" etiqueta="Nota digital (opcional)" error={errores.notaDigital}>
            <textarea id="notaDigital" name="notaDigital" rows={2} maxLength={300} aria-invalid={invalido("notaDigital")} aria-describedby={describe("notaDigital")} />
          </Campo>
        </div>
        <div className="sm:col-span-2">
          <Campo nombre="metodoPago" etiqueta="3. ¿Cómo vas a pagar?" ayuda="Los datos de pago te los enviamos por WhatsApp al confirmar." error={errores.metodoPago}>
            <select id="metodoPago" name="metodoPago" required defaultValue="" aria-invalid={invalido("metodoPago")} aria-describedby={["metodoPago-ayuda", errores.metodoPago ? "metodoPago-error" : ""].filter(Boolean).join(" ")}>
              <option value="" disabled>Elige un método</option>
              {(Object.keys(METODOS_PAGO) as MetodoPago[]).map((m) => <option key={m} value={m}>{METODOS_PAGO[m]}</option>)}
            </select>
          </Campo>
        </div>

        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label htmlFor="sitio_web">No llenar este campo</label>
          <input id="sitio_web" name="sitio_web" tabIndex={-1} autoComplete="off" />
        </div>

        <div className="campo sm:col-span-2">
          <label className="flex items-start gap-3 font-normal">
            <input type="checkbox" name="consentimiento" required className="mt-1.5 size-5 shrink-0" aria-invalid={invalido("consentimiento")} aria-describedby={describe("consentimiento")} />
            <span>
              Acepto que el capítulo use mis datos personales solo para gestionar mi pedido, según la{" "}
              <a href="/politica-de-datos" target="_blank" rel="noopener" className="enlace">política de datos</a>.
            </span>
          </label>
          {errores.consentimiento && <p id="consentimiento-error" className="error-campo">{errores.consentimiento}</p>}
        </div>

        <div className="sm:col-span-2">
          <Turnstile claveSitio={claveSitio} reiniciar={estado.intento} />
          {errores.turnstile && <p id="turnstile-error" className="error-campo">{errores.turnstile}</p>}
        </div>

        <div className="sm:col-span-2">
          <button type="submit" className="boton boton-primario" disabled={enviando || lineas.length === 0 || !hayPrincipal}>
            {enviando ? "Enviando…" : `Hacer pedido${lineas.length ? ` · ${formatearSoles(total)}` : ""}`}
          </button>
        </div>
      </section>
    </form>
  );
}
