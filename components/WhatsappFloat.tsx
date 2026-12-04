"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { getConsent } from "@/lib/consent";
import { WA_NUMERO } from "@/lib/reservas";

// Botón verde de WhatsApp con una burbuja de mensaje: a los pocos segundos aparece "escribiendo…",
// luego una pregunta según la página (en un servicio, el precio y las horas, que es lo que más se
// pregunta) y un globito rojo con un 1 sobre el ícono. Se muestra una vez por página en cada visita;
// si la persona la cierra con la ×, no vuelve a salir en esa visita. Espera a que se responda el
// aviso de cookies para no taparlo. Los clics de la burbuja se cuentan aparte ("burbuja").

/** Nombre corto de cada servicio a domicilio según su página (ver data/servicios-lp.ts). */
const SERVICIOS: Record<string, string> = {
  "/lifting-de-pestanas": "el lifting de pestañas",
  "/limpieza-facial-profunda": "la limpieza facial",
  "/hidratacion-facial": "la hidratación facial",
  "/laminado-de-cejas": "el laminado de cejas",
  "/perfilado-de-cejas": "el perfilado de cejas",
  "/tratamiento-anti-edad": "el tratamiento anti-edad",
};

/** Mensaje del botón verde cuando la burbuja no está abierta (el de siempre). */
const TEXTO_BOTON = "Hola Piel de Ángel, me gustaría reservar una hora";
/** Tiempo en la página antes de que aparezca la burbuja. */
const ESPERA_MS = 7000;
/** Lo que dura el "escribiendo…" antes de mostrar el mensaje. */
const ESCRIBIENDO_MS = 1500;
const CLAVE_CERRADA = "pa_burbuja_cerrada";
const CLAVE_VISTA = "pa_burbuja_vista:";

type Mensaje = { saludo: string; boton: string; texto: string };

function mensajePara(path: string, producto: string): Mensaje {
  const servicio = SERVICIOS[path];
  if (servicio) {
    return {
      saludo: `Hola 👋 ¿Te contamos cuánto cuesta ${servicio} y qué horas quedan esta semana?`,
      boton: "Sí, cuéntame",
      texto: `Hola, ¿cuánto cuesta ${servicio} a domicilio y qué horas tienen disponibles?`,
    };
  }
  if (path === "/regalos-navidad") {
    return {
      saludo: "Hola 👋 ¿Buscas un regalo? Cuéntanos para quién es y te ayudamos a elegir 🎁",
      boton: "Sí, ayúdame",
      texto: "Hola, quiero hacer un regalo de Navidad y necesito ayuda para elegir.",
    };
  }
  if (path === "/rutina-skincare-coreana") {
    return {
      saludo: "Hola 👋 ¿No sabes cuál es tu tipo de piel? Te ayudamos a armar tu rutina.",
      boton: "Sí, ayúdame",
      texto: "Hola, quiero armar mi rutina de skincare y no sé qué productos me sirven para mi tipo de piel.",
    };
  }
  if (path.startsWith("/producto/")) {
    return {
      saludo: "Hola 👋 ¿Tienes dudas con este producto? Te ayudamos a ver si es para tu tipo de piel.",
      boton: "Sí, quiero preguntar",
      texto: producto ? `Hola, tengo una duda sobre ${producto}.` : "Hola, tengo una duda sobre un producto.",
    };
  }
  return {
    saludo: "Hola 👋 ¿Te ayudamos en algo? Pregúntanos precios, horas a domicilio o qué producto le va a tu piel.",
    boton: "Sí, quiero preguntar",
    texto: "Hola Piel de Ángel, tengo una consulta.",
  };
}

function leer(clave: string) {
  try {
    return sessionStorage.getItem(clave);
  } catch {
    return null;
  }
}
function guardar(clave: string) {
  try {
    sessionStorage.setItem(clave, "1");
  } catch {}
}

const enlace = (texto: string) => `https://wa.me/${WA_NUMERO}?text=${encodeURIComponent(texto)}`;

type Estado = "oculta" | "escribiendo" | "visible";

export default function WhatsappFloat() {
  const path = usePathname();
  const [estado, setEstado] = useState<Estado>("oculta");
  const [producto, setProducto] = useState("");

  useEffect(() => {
    if (path.startsWith("/admin")) return;
    if (leer(CLAVE_CERRADA) || leer(CLAVE_VISTA + path)) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const intentar = () => {
      // Mientras el aviso de cookies esté abierto, esperar: los dos irían en la misma esquina.
      if (getConsent() === null) {
        timers.push(setTimeout(intentar, 1500));
        return;
      }
      guardar(CLAVE_VISTA + path);
      setProducto(document.querySelector("h1")?.textContent?.trim() ?? "");
      setEstado("escribiendo");
      timers.push(setTimeout(() => setEstado("visible"), sinMovimiento ? 0 : ESCRIBIENDO_MS));
    };
    timers.push(setTimeout(intentar, ESPERA_MS));
    return () => timers.forEach(clearTimeout);
  }, [path]);

  const m = mensajePara(path, producto);
  const abierta = estado !== "oculta";

  function cerrar() {
    guardar(CLAVE_CERRADA);
    setEstado("oculta");
  }
  // Al tocar un enlace, cerrar recién después del clic: si el enlace sale de la página durante el
  // clic, el navegador no abre WhatsApp.
  const cerrarDespues = () => setTimeout(cerrar, 0);

  return (
    <>
      {abierta && (
        <aside className="wa-burbuja" aria-label="Mensaje de Piel de Ángel">
          <button type="button" className="wa-burbuja-cerrar" aria-label="Cerrar mensaje" onClick={cerrar}>
            ×
          </button>
          <div className="wa-burbuja-cabeza">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-pa.jpg" alt="" width={36} height={36} />
            <div>
              <strong>Piel de Ángel</strong>
              <span>Estética a domicilio</span>
            </div>
          </div>
          <div className="wa-burbuja-globo" aria-live="polite">
            {estado === "escribiendo" ? (
              <span className="wa-escribiendo" role="img" aria-label="Escribiendo">
                <i />
                <i />
                <i />
              </span>
            ) : (
              m.saludo
            )}
          </div>
          {estado === "visible" && (
            <a href={enlace(m.texto)} target="_blank" rel="noopener noreferrer" className="wa-burbuja-boton" onClick={cerrarDespues}>
              <i className="fa-brands fa-whatsapp" aria-hidden="true" /> {m.boton}
            </a>
          )}
        </aside>
      )}
      <a
        // Con la burbuja abierta, el botón verde lleva la misma pregunta que ella.
        href={enlace(abierta ? m.texto : TEXTO_BOTON)}
        target="_blank"
        rel="noopener noreferrer"
        className={`whatsapp-float${abierta ? " con-burbuja" : ""}`}
        aria-label="Escribir por WhatsApp"
        onClick={() => abierta && cerrarDespues()}
      >
        <i className="fa-brands fa-whatsapp" aria-hidden="true" />
        {abierta && (
          <span className="wa-aviso" aria-hidden="true">
            1
          </span>
        )}
        <span className="whatsapp-tooltip">¡Escríbenos!</span>
      </a>
    </>
  );
}
