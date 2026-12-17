"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
import { enviarPostulacion } from "@/app/postular/actions";
import { Turnstile } from "./Turnstile";
import {
  ESTADO_INICIAL,
  pasoDelCampo,
  type EstadoFormulario,
} from "@/lib/postulacion";

interface Props {
  areas: { slug: string; nombre: string }[];
  areaInicial?: string;
  convocatoria: string;
  claveSitio: string;
}

const PASOS = ["Tus datos", "Tus estudios", "Tu postulación"] as const;

function Campo({
  nombre,
  etiqueta,
  error,
  ayuda,
  children,
}: {
  nombre: string;
  etiqueta: string;
  error?: string;
  ayuda?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="campo">
      <label htmlFor={nombre}>{etiqueta}</label>
      {ayuda && (
        <p id={`${nombre}-ayuda`} className="ayuda">
          {ayuda}
        </p>
      )}
      {children}
      {error && (
        <p id={`${nombre}-error`} className="error-campo">
          {error}
        </p>
      )}
    </div>
  );
}

export function FormularioPostulacion({
  areas,
  areaInicial,
  convocatoria,
  claveSitio,
}: Props) {
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(
    enviarPostulacion,
    ESTADO_INICIAL,
  );
  // Paso elegido por la persona y respuesta del servidor ya atendida. Si llega
  // una respuesta con errores nueva, se muestra el primer paso con error.
  const [nav, setNav] = useState({ paso: 1, visto: 0 });
  const formulario = useRef<HTMLFormElement>(null);
  const resumen = useRef<HTMLDivElement>(null);

  const errores = estado.errores ?? {};
  const pasoConError = Object.keys(errores).length
    ? Math.min(...Object.keys(errores).map(pasoDelCampo))
    : null;
  const hayRespuestaNueva = estado.intento > nav.visto && !estado.ok;
  const paso = hayRespuestaNueva && pasoConError ? pasoConError : nav.paso;

  useEffect(() => {
    if (estado.intento > 0) resumen.current?.focus();
  }, [estado.intento]);

  const ir = (n: number) => setNav({ paso: n, visto: estado.intento });

  function siguiente() {
    const panel = formulario.current?.querySelector<HTMLElement>(
      `[data-paso="${paso}"]`,
    );
    const campos = panel?.querySelectorAll<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >("input, select, textarea");
    for (const c of campos ?? []) {
      if (!c.reportValidity()) return;
    }
    ir(paso + 1);
    formulario.current?.scrollIntoView({ block: "start" });
  }

  function alEnviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    startTransition(() => accion(datos));
  }

  if (estado.ok) {
    return (
      <div
        ref={resumen}
        tabIndex={-1}
        role="status"
        className="border border-linea-fuerte bg-papel p-6 md:p-8"
      >
        <h3 className="nombre text-2xl">Recibimos tu postulación</h3>
        <p className="mt-3 max-w-[50ch] text-tinta/80">
          Te enviamos una confirmación al correo que escribiste (revisa también
          el spam). Si tu postulación avanza, te escribiremos para coordinar la
          entrevista.
        </p>
      </div>
    );
  }

  const invalido = (campo: string) => (errores[campo] ? true : undefined);
  const describe = (campo: string, conAyuda = false) =>
    [conAyuda ? `${campo}-ayuda` : null, errores[campo] ? `${campo}-error` : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <form
      ref={formulario}
      onSubmit={alEnviar}
      className="scroll-mt-4"
      aria-label={`Postulación, ${convocatoria}`}
    >
      <ol className="flex flex-wrap gap-x-6 gap-y-1 border-b border-linea-fuerte pb-3">
        {PASOS.map((nombre, i) => (
          <li
            key={nombre}
            aria-current={paso === i + 1 ? "step" : undefined}
            className={paso === i + 1 ? "font-bold" : "text-tinta/60"}
          >
            <span className="nombre text-ultramar">{i + 1}</span>{" "}
            <span>{nombre}</span>
          </li>
        ))}
      </ol>

      {(estado.mensaje || Object.keys(errores).length > 0) && (
        <div
          ref={resumen}
          tabIndex={-1}
          role="alert"
          className="mt-6 border-2 border-senal bg-papel p-4"
        >
          <p className="font-bold">
            {estado.mensaje ?? "Revisa los campos marcados."}
          </p>
        </div>
      )}

      {/* Paso 1 */}
      <fieldset data-paso="1" hidden={paso !== 1} className="mt-6 grid gap-5 sm:grid-cols-2">
        <legend className="sr-only">Tus datos</legend>
        <Campo nombre="nombres" etiqueta="Nombres" error={errores.nombres}>
          <input id="nombres" name="nombres" required maxLength={80} autoComplete="given-name"
            aria-invalid={invalido("nombres")} aria-describedby={describe("nombres")} />
        </Campo>
        <Campo nombre="apellidoPaterno" etiqueta="Apellido paterno" error={errores.apellidoPaterno}>
          <input id="apellidoPaterno" name="apellidoPaterno" required maxLength={60} autoComplete="family-name"
            aria-invalid={invalido("apellidoPaterno")} aria-describedby={describe("apellidoPaterno")} />
        </Campo>
        <Campo nombre="apellidoMaterno" etiqueta="Apellido materno" error={errores.apellidoMaterno}>
          <input id="apellidoMaterno" name="apellidoMaterno" required maxLength={60}
            aria-invalid={invalido("apellidoMaterno")} aria-describedby={describe("apellidoMaterno")} />
        </Campo>
        <Campo nombre="correo" etiqueta="Correo" error={errores.correo}>
          <input id="correo" name="correo" type="email" required maxLength={120} autoComplete="email"
            aria-invalid={invalido("correo")} aria-describedby={describe("correo")} />
        </Campo>
        <Campo nombre="telefono" etiqueta="Teléfono (opcional)" error={errores.telefono}>
          <input id="telefono" name="telefono" type="tel" maxLength={20} autoComplete="tel"
            aria-invalid={invalido("telefono")} aria-describedby={describe("telefono")} />
        </Campo>
      </fieldset>

      {/* Paso 2 */}
      <fieldset data-paso="2" hidden={paso !== 2} className="mt-6 grid gap-5 sm:grid-cols-2">
        <legend className="sr-only">Tus estudios</legend>
        <Campo nombre="universidad" etiqueta="Universidad" error={errores.universidad}>
          <input id="universidad" name="universidad" required maxLength={100} defaultValue="PUCP"
            aria-invalid={invalido("universidad")} aria-describedby={describe("universidad")} />
        </Campo>
        <Campo nombre="carrera" etiqueta="Carrera" error={errores.carrera}>
          <input id="carrera" name="carrera" required maxLength={100}
            aria-invalid={invalido("carrera")} aria-describedby={describe("carrera")} />
        </Campo>
        <Campo nombre="ciclo" etiqueta="Ciclo actual (opcional)" error={errores.ciclo}>
          <input id="ciclo" name="ciclo" type="number" inputMode="numeric" min={1} max={14}
            aria-invalid={invalido("ciclo")} aria-describedby={describe("ciclo")} />
        </Campo>
        <Campo
          nombre="codigoAlumno"
          etiqueta="Código de alumno (opcional)"
          ayuda="Si estudias en otra universidad, déjalo vacío."
          error={errores.codigoAlumno}
        >
          <input id="codigoAlumno" name="codigoAlumno" maxLength={11} autoComplete="off"
            aria-invalid={invalido("codigoAlumno")} aria-describedby={describe("codigoAlumno", true)} />
        </Campo>
      </fieldset>

      {/* Paso 3 */}
      <fieldset data-paso="3" hidden={paso !== 3} className="mt-6 grid gap-5">
        <legend className="sr-only">Tu postulación</legend>
        <Campo nombre="areaSlug" etiqueta="Área a la que postulas" error={errores.areaSlug}>
          <select id="areaSlug" name="areaSlug" required defaultValue={areaInicial ?? ""}
            aria-invalid={invalido("areaSlug")} aria-describedby={describe("areaSlug")}>
            <option value="" disabled>Elige un área</option>
            {areas.map((a) => (
              <option key={a.slug} value={a.slug}>{a.nombre}</option>
            ))}
          </select>
        </Campo>
        <Campo
          nombre="motivacion"
          etiqueta="¿Por qué quieres unirte y qué te gustaría aportar?"
          ayuda="Entre 50 y 1500 caracteres."
          error={errores.motivacion}
        >
          <textarea id="motivacion" name="motivacion" required minLength={50} maxLength={1500} rows={7}
            aria-invalid={invalido("motivacion")} aria-describedby={describe("motivacion", true)} />
        </Campo>

        {/* Campo trampa: las personas no lo ven ni lo alcanzan con el teclado */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label htmlFor="sitio_web">No llenar este campo</label>
          <input id="sitio_web" name="sitio_web" tabIndex={-1} autoComplete="off" />
        </div>

        <div className="campo">
          <label className="flex items-start gap-3 font-normal">
            <input type="checkbox" name="consentimiento" required className="mt-1.5 size-5 shrink-0"
              aria-invalid={invalido("consentimiento")} aria-describedby={describe("consentimiento")} />
            <span>
              Acepto que el capítulo use mis datos personales solo para gestionar
              mi postulación, según la{" "}
              <a href="/politica-de-datos" target="_blank" rel="noopener" className="enlace">
                política de datos
              </a>
              .
            </span>
          </label>
          {errores.consentimiento && (
            <p id="consentimiento-error" className="error-campo">{errores.consentimiento}</p>
          )}
        </div>

        {paso === 3 && <Turnstile claveSitio={claveSitio} reiniciar={estado.intento} />}
        {errores.turnstile && (
          <p id="turnstile-error" className="error-campo">{errores.turnstile}</p>
        )}
      </fieldset>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        {paso > 1 && (
          <button type="button" className="boton boton-borde" onClick={() => ir(paso - 1)}>
            Atrás
          </button>
        )}
        {paso < 3 ? (
          <button type="button" className="boton boton-primario" onClick={siguiente}>
            Siguiente
          </button>
        ) : (
          <button type="submit" className="boton boton-primario" disabled={enviando}>
            {enviando ? "Enviando…" : "Enviar postulación"}
          </button>
        )}
      </div>
    </form>
  );
}
