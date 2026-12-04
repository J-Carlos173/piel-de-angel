/**
 * Campaña de regalos de Navidad (página /regalos-navidad, enlace en el menú y aviso en la tienda).
 * Pasada esta hora todo se oculta solo: la página queda en noindex y sale del sitemap, igual que
 * Ciberday (lib/ciberday.ts). Para el próximo año basta con cambiar la fecha.
 */
export const NAVIDAD_FIN = new Date("2026-12-25T23:59:59-03:00");

export function navidadActiva(ahora: number = Date.now()): boolean {
  return ahora <= NAVIDAD_FIN.getTime();
}

/** El último sábado antes del 25 de diciembre (en Santiago se despacha los sábados). */
export function ultimoSabadoAntesDeNavidad(): Date {
  const d = new Date(Date.UTC(NAVIDAD_FIN.getUTCFullYear(), 11, 24, 12));
  while (d.getUTCDay() !== 6) d.setUTCDate(d.getUTCDate() - 1);
  return d;
}
