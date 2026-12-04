import type { CSSProperties } from "react";

// Copos de nieve que caen sobre la portada de Navidad. Solo CSS: las posiciones salen de una serie
// fija (no de Math.random), así el HTML es siempre el mismo. Con "reducir movimiento" quedan quietos.
function serie(semilla: number) {
  let s = semilla;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const r = serie(20261225);
const COPOS = Array.from({ length: 44 }, (_, i) => {
  const forma = i % 4 === 0;
  return {
    forma,
    x: Math.round(r() * 1000) / 10,
    y: Math.round(r() * 900) / 10,
    tam: Math.round(forma ? 12 + r() * 10 : 3 + r() * 4),
    caida: Math.round((10 + r() * 10) * 10) / 10,
    espera: -Math.round(r() * 200) / 10,
    vaiven: Math.round((2.5 + r() * 3) * 10) / 10,
    opacidad: Math.round((0.35 + r() * 0.5) * 100) / 100,
  };
});

function Copo({ tam }: { tam: number }) {
  return (
    <svg viewBox="-10 -10 20 20" width={tam} height={tam}>
      <g stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" fill="none">
        {[0, 60, 120].map((a) => (
          <path key={a} transform={`rotate(${a})`} d="M0 -9V9M0 -5.5l-2.6 -2.6M0 -5.5l2.6 -2.6M0 5.5l-2.6 2.6M0 5.5l2.6 2.6" />
        ))}
      </g>
    </svg>
  );
}

export default function Nieve() {
  return (
    <div className="nvd-nieve" aria-hidden="true">
      {COPOS.map((c, i) => (
        <span
          key={i}
          className="copo"
          style={
            {
              left: `${c.x}%`,
              "--y": `${c.y}%`,
              "--caida": `${c.caida}s`,
              "--espera": `${c.espera}s`,
              "--o": c.opacidad,
            } as CSSProperties
          }
        >
          <span className="copo-vaiven" style={{ "--vaiven": `${c.vaiven}s` } as CSSProperties}>
            {c.forma ? <Copo tam={c.tam} /> : <i style={{ width: c.tam, height: c.tam }} />}
          </span>
        </span>
      ))}
    </div>
  );
}
