const ZONA = "America/Lima";

const fechaLarga = new Intl.DateTimeFormat("es-PE", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: ZONA,
});

const fechaCorta = new Intl.DateTimeFormat("es-PE", {
  day: "numeric",
  month: "short",
  timeZone: ZONA,
});

const hora = new Intl.DateTimeFormat("es-PE", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: ZONA,
});

export function formatearFecha(fecha: Date): string {
  return fechaLarga.format(fecha);
}

export function formatearFechaCorta(fecha: Date): string {
  return fechaCorta.format(fecha);
}

export function formatearHora(fecha: Date): string {
  return hora.format(fecha);
}

// Valor para el atributo datetime de <time>
export function isoFecha(fecha: Date): string {
  return fecha.toISOString();
}

const soles = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
});

/** 12.5 -> "S/ 12.50" */
export function formatearSoles(monto: number): string {
  return soles.format(monto).replace(/ /g, " ");
}

const partes = new Intl.DateTimeFormat("es-PE", {
  day: "numeric",
  month: "numeric",
  year: "numeric",
  hour: "numeric",
  hour12: false,
  timeZone: ZONA,
});

function enLima(fecha: Date) {
  const p = Object.fromEntries(
    partes.formatToParts(fecha).map((x) => [x.type, Number(x.value)]),
  );
  return { dia: p.day, mes: p.month, anio: p.year, hora: p.hour % 24 };
}

/** Las fechas guardadas a las 00:00 de Lima se consideran "sin hora". */
export function tieneHora(fecha: Date): boolean {
  const { hora } = enLima(fecha);
  return hora !== 0 || fecha.getUTCMinutes() !== 0;
}

const soloMes = new Intl.DateTimeFormat("es-PE", { month: "long", timeZone: ZONA });

/** "28 de marzo de 2026", "24 y 25 de julio de 2026", "4 al 9 de mayo de 2026". */
export function formatearRango(inicio: Date, fin?: Date | null): string {
  if (!fin) return formatearFecha(inicio);
  const a = enLima(inicio);
  const b = enLima(fin);
  if (a.anio === b.anio && a.mes === b.mes) {
    if (a.dia === b.dia) return formatearFecha(inicio);
    const union = b.dia - a.dia === 1 ? "y" : "al";
    return `${a.dia} ${union} ${b.dia} de ${soloMes.format(inicio).toLowerCase()} de ${a.anio}`;
  }
  return `${formatearFecha(inicio)} – ${formatearFecha(fin)}`;
}
