// Qué visitas no se cuentan en el contador propio (visitas y clics en WhatsApp).

/** Robots y navegadores automáticos que se declaran como tales (incluye Googlebot, que ejecuta la página). */
export const ROBOT_NAVEGADOR = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|whatsapp/i;

/** Lo mismo más clientes de línea de comandos, para revisar el agente que llega al servidor. */
export const ROBOT_SERVIDOR = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|whatsapp|curl|wget|python|httpclient/i;

const CLAVE = "pa_no_contar";

/**
 * true si esta visita no se debe contar: un robot o navegador automático, o un navegador marcado
 * con ?no_contar=1 (lo usan las revisiones automáticas del sitio; ?no_contar=0 lo desmarca).
 * Solo en el navegador.
 */
export function noContar(): boolean {
  try {
    if (navigator.webdriver || ROBOT_NAVEGADOR.test(navigator.userAgent)) return true;
    const marca = new URLSearchParams(window.location.search).get("no_contar");
    if (marca === "1") localStorage.setItem(CLAVE, "1");
    else if (marca === "0") localStorage.removeItem(CLAVE);
    return localStorage.getItem(CLAVE) === "1";
  } catch {
    return false;
  }
}
