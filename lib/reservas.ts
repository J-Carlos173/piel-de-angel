// Cómo se reservan los servicios a domicilio.
// Desde el 2026-11-29 todo va por WhatsApp (decisión de Carlos): la agenda web queda oculta
// y los precios de los servicios no se muestran, para que la clienta escriba y Tere le explique
// el valor y lo que incluye. Para volver atrás basta con poner estas dos constantes en true:
// el componente Agenda, la API de reservas y los textos de Tere en el panel siguen intactos.
export const AGENDA_WEB_VISIBLE = false;
export const PRECIOS_SERVICIOS_VISIBLES = false;

export const WA_NUMERO = "56977031461";

export function waLink(texto?: string) {
  return texto
    ? `https://wa.me/${WA_NUMERO}?text=${encodeURIComponent(texto)}`
    : `https://wa.me/${WA_NUMERO}`;
}

// Respuesta de "¿Cuánto cuesta y cómo reservo?" mientras los precios están ocultos.
export const FAQ_CUANTO_WHATSAPP =
  "Escríbenos por WhatsApp y te contamos el valor, lo que incluye y los horarios disponibles en tu comuna. Coordinamos tu hora por ahí mismo.";
