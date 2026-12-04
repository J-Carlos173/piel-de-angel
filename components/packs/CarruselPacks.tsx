"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Fila horizontal de packs: se desliza con el dedo (o la rueda/trackpad). Arriba, flechas y una
// barra que muestra cuánto falta. Cada tarjeta se detiene alineada (scroll-snap).
export default function CarruselPacks({ children, etiqueta }: { children: ReactNode; etiqueta: string }) {
  const fila = useRef<HTMLDivElement>(null);
  const [avance, setAvance] = useState(0);
  const [visible, setVisible] = useState(1);
  const [inicio, setInicio] = useState(true);
  const [fin, setFin] = useState(false);

  useEffect(() => {
    const el = fila.current;
    if (!el) return;
    const medir = () => {
      const max = el.scrollWidth - el.clientWidth;
      setAvance(max > 0 ? el.scrollLeft / max : 0);
      setVisible(el.scrollWidth > 0 ? Math.min(1, el.clientWidth / el.scrollWidth) : 1);
      setInicio(el.scrollLeft < 8);
      setFin(el.scrollLeft >= max - 8);
    };
    medir();
    el.addEventListener("scroll", medir, { passive: true });
    window.addEventListener("resize", medir);
    return () => {
      el.removeEventListener("scroll", medir);
      window.removeEventListener("resize", medir);
    };
  }, []);

  const mover = (dir: 1 | -1) => {
    const el = fila.current;
    if (!el) return;
    const tarjeta = el.firstElementChild as HTMLElement | null;
    const paso = tarjeta ? tarjeta.offsetWidth + 24 : el.clientWidth * 0.8;
    const suave = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * paso, behavior: suave ? "smooth" : "auto" });
  };

  const sinDesliz = inicio && fin;

  return (
    <div className="carrusel">
      {!sinDesliz && (
        <div className="carrusel-controles">
          <div className="carrusel-barra" aria-hidden="true">
            <span style={{ width: `${visible * 100}%`, left: `${avance * (1 - visible) * 100}%` }} />
          </div>
          <p className="carrusel-pista" aria-hidden="true">
            <i className="fa-solid fa-hand-pointer" /> Desliza para ver más
          </p>
          <button type="button" className="carrusel-flecha" onClick={() => mover(-1)} disabled={inicio} aria-label="Ver anteriores">
            <i className="fa-solid fa-chevron-left" aria-hidden="true" />
          </button>
          <button type="button" className="carrusel-flecha" onClick={() => mover(1)} disabled={fin} aria-label="Ver siguientes">
            <i className="fa-solid fa-chevron-right" aria-hidden="true" />
          </button>
        </div>
      )}
      <div className="carrusel-fila" ref={fila} role="region" aria-label={etiqueta} tabIndex={0}>
        {children}
      </div>
    </div>
  );
}
