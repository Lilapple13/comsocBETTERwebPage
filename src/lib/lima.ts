// Los formularios del panel usan hora de Lima (UTC-5, sin horario de verano).
const DESFASE = "-05:00";

/** "2026-11-05T18:30" (campo datetime-local) -> Date. Devuelve null si no es válido. */
export function desdeLima(valor: string | null | undefined): Date | null {
  if (!valor) return null;
  const fecha = new Date(`${valor.length === 16 ? `${valor}:00` : valor}${DESFASE}`);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

/** Fecha sola ("2026-11-05") -> inicio o final de ese día en Lima. */
export function diaLima(valor: string, final = false): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return null;
  return desdeLima(`${valor}T${final ? "23:59:59" : "00:00:00"}`);
}

/** Date -> valor para un campo datetime-local, en hora de Lima. */
export function haciaLima(fecha: Date | null | undefined): string {
  if (!fecha) return "";
  return new Date(fecha.getTime() - 5 * 3600 * 1000).toISOString().slice(0, 16);
}

/** Date -> valor para un campo date, en hora de Lima. */
export function diaParaCampo(fecha: Date | null | undefined): string {
  return haciaLima(fecha).slice(0, 10);
}
