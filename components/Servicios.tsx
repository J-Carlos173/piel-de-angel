"use client";

import { useEffect, useState } from "react";
import { useReveal } from "@/hooks/useReveal";
import { COMUNAS, slugParaServicio } from "@/data/servicios-lp";
import { AGENDA_WEB_VISIBLE, PRECIOS_SERVICIOS_VISIBLES, waLink } from "@/lib/reservas";

export type ServicioTarjeta = {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  precio: number;
  duracion: number;
  categoria: string;
};

function fmtPrecio(n: number) {
  return "$" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// `inicial` y `zonasIniciales` llegan del servidor (app/page.tsx) con los servicios reales, para que
// el HTML que lee Google ya los traiga. Antes se partía de 6 tarjetas de ejemplo con fotos de Unsplash.
export default function Servicios({
  inicial = [],
  zonasIniciales = [],
}: {
  inicial?: ServicioTarjeta[];
  zonasIniciales?: string[];
}) {
  const [servicios, setServicios] = useState<ServicioTarjeta[]>(inicial);
  const [zonas, setZonas] = useState<string[]>(zonasIniciales.length > 0 ? zonasIniciales : COMUNAS);
  const ref = useReveal([servicios]);

  useEffect(() => {
    // Respaldo: si el servidor no pudo leer la base, se piden desde el navegador como antes.
    if (inicial.length > 0) return;
    fetch("/api/services")
      .then((r) => r.json())
      .then((data) => {
        if (data.servicios?.length > 0) setServicios(data.servicios);
        if (data.zonas?.length > 0) setZonas(data.zonas);
      })
      .catch(() => {});
  }, [inicial.length]);

  return (
    <section className="servicios" id="servicios" ref={ref}>
      <div className="container">
        <div className="section-header reveal">
          <span className="eyebrow">Servicios a domicilio</span>
          <h2 className="section-title">
            Tratamientos <em>diseñados para ti</em>
          </h2>
          <p className="section-subtitle">
            Cada tratamiento es una experiencia sensorial cuidadosamente curada para
            nutrir, revitalizar y devolverle a tu piel su luminosidad natural.
          </p>
          <p className="servicios-zona">
            <i className="fa-solid fa-house-chimney" /> Vamos a tu casa en {zonas.slice(0, -1).join(", ")} y {zonas[zonas.length - 1]}
          </p>
        </div>

        <div className="servicios-grid">
          {servicios.map((s) => (
            <div className="servicio-card reveal" key={s.id}>
              <div className="servicio-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.thumbnail} alt={s.title} loading="lazy" decoding="async" />
                <span className="servicio-domicilio">
                  <i className="fa-solid fa-house-chimney" /> A domicilio
                </span>
              </div>
              <div className="servicio-content">
                <h3>{s.title}</h3>
                <p>{s.description}</p>
                {((PRECIOS_SERVICIOS_VISIBLES && s.precio > 0) || s.duracion > 0) && (
                  <p style={{ fontSize: "0.8rem", color: "var(--rosa-deep)", fontFamily: "Montserrat, sans-serif", marginBottom: "0.5rem", opacity: 0.85 }}>
                    {PRECIOS_SERVICIOS_VISIBLES && s.precio > 0 && fmtPrecio(s.precio)}
                    {PRECIOS_SERVICIOS_VISIBLES && s.precio > 0 && s.duracion > 0 && " · "}
                    {s.duracion > 0 && `${s.duracion} min`}
                  </p>
                )}
                {AGENDA_WEB_VISIBLE ? (
                  <a href="#agenda" className="servicio-btn">
                    Agendar <i className="fa-solid fa-calendar-check" />
                  </a>
                ) : (
                  <a
                    href={waLink(`Hola, quiero reservar ${s.title.toLowerCase()} a domicilio. Soy de (indica tu comuna).`)}
                    className="servicio-btn"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Consultar por WhatsApp <i className="fa-brands fa-whatsapp" />
                  </a>
                )}
                {slugParaServicio(s.title) && (
                  <a href={`/${slugParaServicio(s.title)}`} className="servicio-btn" style={{ marginLeft: 20 }}>
                    Más info
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="reveal" style={{ textAlign: "center", marginTop: 48 }}>
          {AGENDA_WEB_VISIBLE ? (
            <a href="#agenda" className="btn-primary">
              <i className="fa-regular fa-calendar" /> Reservar Hora
            </a>
          ) : (
            <a
              href={waLink("Hola Piel de Ángel, quiero reservar una hora a domicilio. Soy de (indica tu comuna).")}
              className="btn-primary"
              target="_blank"
              rel="noopener noreferrer"
            >
              <i className="fa-brands fa-whatsapp" /> Consulta precio y horarios
            </a>
          )}
          {!AGENDA_WEB_VISIBLE && (
            <p className="lp-wa-nota" style={{ marginTop: 14 }}>Te respondemos por WhatsApp, sin compromiso.</p>
          )}
        </div>
      </div>
    </section>
  );
}
