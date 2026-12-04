"use client";

import { useRef, useState } from "react";

/**
 * Comparador de antes y después: la foto de "antes" queda a la izquierda de la línea y la de
 * "después" a la derecha. Se arrastra con el dedo o el mouse, o con las flechas del teclado.
 */
export default function AntesDespues({ antes, despues, nombre }: { antes: string; despues: string; nombre: string }) {
  const [pos, setPos] = useState(50);
  const caja = useRef<HTMLDivElement>(null);
  const arrastrando = useRef(false);

  function mover(clientX: number) {
    const r = caja.current?.getBoundingClientRect();
    if (!r || r.width === 0) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  }

  return (
    <div
      ref={caja}
      className="ad"
      style={{ "--pos": `${pos}%` } as React.CSSProperties}
      onPointerDown={(e) => {
        arrastrando.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        mover(e.clientX);
      }}
      onPointerMove={(e) => { if (arrastrando.current) mover(e.clientX); }}
      onPointerUp={() => { arrastrando.current = false; }}
      onPointerCancel={() => { arrastrando.current = false; }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={despues} alt={`${nombre}: después del tratamiento`} className="ad-img" loading="lazy" draggable={false} />
      <div className="ad-antes">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={antes} alt={`${nombre}: antes del tratamiento`} className="ad-img" loading="lazy" draggable={false} />
      </div>
      <span className="ad-etq ad-etq-antes" aria-hidden="true">Antes</span>
      <span className="ad-etq ad-etq-despues" aria-hidden="true">Después</span>
      <div className="ad-linea" aria-hidden="true">
        <span className="ad-tirador">
          <i className="fa-solid fa-arrows-left-right" />
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={Math.round(pos)}
        onChange={(e) => setPos(Number(e.target.value))}
        className="ad-rango"
        aria-label="Comparar antes y después"
      />
    </div>
  );
}
