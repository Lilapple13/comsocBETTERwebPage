import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de datos personales",
  description:
    "Qué datos recoge el capítulo, para qué los usa, quién más los procesa y cómo ejercer tus derechos.",
};

// Fecha de la última revisión del texto. Actualízala cada vez que lo cambies.
const ACTUALIZADO = "8 de diciembre de 2026";

export default function PoliticaDeDatos() {
  return (
    <>
      <PageHeader
        titulo="Política de datos personales"
        texto="Qué datos pedimos, para qué los usamos y cómo puedes pedir que los corrijamos o los borremos."
      />
      <section className="py-16 md:py-24">
        <div className="contenedor">
          <div className="prosa prose prose-lg">
            <p className="etiqueta not-prose">Última actualización: {ACTUALIZADO}</p>

            <h2>1. Quién es responsable</h2>
            <p>
              El responsable de tus datos es el capítulo estudiantil {SITE.nombre} {SITE.universidad}.
              Para cualquier consulta o solicitud sobre tus datos, escríbenos a{" "}
              <a href={`mailto:${SITE.correo}`}>{SITE.correo}</a>.
            </p>

            <h2>2. Qué datos recogemos y para qué</h2>
            <h3>Si postulas al capítulo</h3>
            <p>
              Nombres y apellidos, correo, teléfono (opcional), universidad, carrera, ciclo y código de
              alumno (opcional), el área a la que postulas y tu texto de motivación. Los usamos solo para
              evaluar tu postulación, coordinar la entrevista y comunicarte el resultado.
            </p>
            <h3>Si haces un pedido en la tienda</h3>
            <p>
              Nombre, teléfono, correo (opcional), lugar de entrega, dedicatoria o nota (opcionales) y
              método de pago elegido. Los usamos solo para preparar y entregar tu pedido y coordinar el
              pago contigo por WhatsApp. No guardamos números de tarjeta ni datos bancarios: los pagos se
              coordinan por chat y el comprobante lo envías tú por ese medio.
            </p>
            <h3>Datos técnicos</h3>
            <p>
              Para evitar envíos automáticos (spam) usamos Cloudflare Turnstile, que puede procesar tu
              dirección IP y datos del navegador. También limitamos cuántos envíos puede hacer una misma
              conexión por hora; para eso guardamos solo una huella cifrada de tu IP (no la IP) y la
              borramos a los 2 días. Además, el sitio puede registrar errores técnicos para
              poder corregirlos.
            </p>

            <h2>3. Base del tratamiento</h2>
            <p>
              Tratamos tus datos con tu consentimiento, que das al marcar la casilla de aceptación en el
              formulario correspondiente. Puedes retirarlo en cualquier momento escribiéndonos.
            </p>

            <h2>4. Con quién se comparten</h2>
            <p>
              No vendemos ni cedemos tus datos. Para que el sitio funcione usamos proveedores que los
              procesan por encargo nuestro:
            </p>
            <ul>
              <li><strong>Neon</strong>: base de datos donde se guardan postulaciones y pedidos.</li>
              <li><strong>Vercel</strong>: alojamiento del sitio.</li>
              <li><strong>Resend</strong>: envío de los correos de confirmación y avisos.</li>
              <li><strong>Cloudflare</strong>: verificación antispam (Turnstile).</li>
              <li><strong>Google</strong>: inicio de sesión del equipo del capítulo en el panel interno.</li>
            </ul>
            <p>
              Algunos de estos proveedores pueden almacenar los datos fuera del Perú. Solo acceden a ellos
              las personas del equipo del capítulo autorizadas para gestionar postulaciones o pedidos.
            </p>

            <h2>5. Cuánto tiempo los conservamos</h2>
            <ul>
              <li>
                <strong>Postulaciones:</strong> hasta 12 meses después del cierre de la convocatoria. Si
                ingresas al capítulo, tus datos pasan a la gestión interna de miembros.
              </li>
              <li>
                <strong>Pedidos:</strong> hasta 12 meses después de la entrega, para atender reclamos.
              </li>
            </ul>
            <p>Pasado ese plazo los eliminamos o los dejamos sin posibilidad de identificarte.</p>

            <h2>6. Tus derechos</h2>
            <p>
              Puedes pedir acceso a tus datos, que los corrijamos, que los eliminemos, que dejemos de
              usarlos o retirar tu consentimiento. Escríbenos a{" "}
              <a href={`mailto:${SITE.correo}`}>{SITE.correo}</a> indicando tu nombre y el correo con el
              que postulaste o pediste, y te responderemos en un plazo máximo de 20 días hábiles. Si
              consideras que no atendimos tu solicitud, puedes acudir a la Autoridad Nacional de
              Protección de Datos Personales del Perú.
            </p>

            <h2>7. Seguridad</h2>
            <p>
              Las conexiones al sitio van cifradas, el panel interno exige inicio de sesión con una cuenta
              autorizada y los permisos se limitan por función. Ningún sistema es infalible; si ocurre un
              incidente que afecte tus datos, te lo comunicaremos.
            </p>

            <h2>8. Cambios en esta política</h2>
            <p>
              Si la modificamos, publicaremos la nueva versión en esta página con su fecha de
              actualización.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

