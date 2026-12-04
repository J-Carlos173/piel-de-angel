import type { CSSProperties, ReactNode } from "react";
import type { PasoId } from "@/data/rutinas";

// Los 7 productos de la rutina dibujados como personajes: cada uno con su forma (aceite con
// bomba, espuma en tubo, tónico alto, sérum con gotario, contorno, pote de crema y protector con
// sol), una carita que pestañea y un leve balanceo. Decorativos (aria-hidden). Cada dibujo está
// apoyado en y = 0 y centrado en x = 0.
const OJOS = "#3A3331";

function Cara({ y, sep = 7, mejilla = "#D8A7B1", pestanas = false }: { y: number; sep?: number; mejilla?: string; pestanas?: boolean }) {
  return (
    <g>
      <g className="bot-ojos">
        <circle cx={-sep} cy={y} r="2.6" fill={OJOS} />
        <circle cx={sep} cy={y} r="2.6" fill={OJOS} />
        {pestanas &&
          [-sep, sep].map((cx) => (
            <path
              key={cx}
              d={`M ${cx - 2.2} ${y - 3} l -1.6 -2.4 M ${cx} ${y - 3.4} v -2.8 M ${cx + 2.2} ${y - 3} l 1.6 -2.4`}
              stroke={OJOS}
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          ))}
      </g>
      <path d={`M -4.5 ${y + 5.5} Q 0 ${y + 9.5} 4.5 ${y + 5.5}`} fill="none" stroke={OJOS} strokeWidth="1.8" strokeLinecap="round" />
      <ellipse cx={-sep - 4.5} cy={y + 4.5} rx="3.6" ry="2.2" fill={mejilla} opacity="0.6" />
      <ellipse cx={sep + 4.5} cy={y + 4.5} rx="3.6" ry="2.2" fill={mejilla} opacity="0.6" />
    </g>
  );
}

const Brillo = ({ d }: { d: string }) => (
  <path d={d} fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" opacity="0.5" />
);

const DIBUJOS: Partial<Record<PasoId, { ancho: number; dibujo: ReactNode }>> = {
  aceite: {
    ancho: 44,
    dibujo: (
      <>
        <rect x="-22" y="-116" width="44" height="116" rx="11" fill="#EBDDC2" />
        <rect x="-8" y="-130" width="16" height="16" rx="3" fill="#C68A95" />
        <rect x="-3.5" y="-146" width="7" height="18" rx="2" fill="#C68A95" />
        <rect x="-6" y="-154" width="28" height="8" rx="4" fill="#C68A95" />
        <rect x="-16" y="-86" width="32" height="54" rx="8" fill="#FBFAF8" />
        <Brillo d="M -18.5 -104 V -40" />
        <Cara y={-70} />
        <path d="M 0 -52 C 3 -47 4.5 -44 0 -40 C -4.5 -44 -3 -47 0 -52 Z" fill="#D8A7B1" />
      </>
    ),
  },
  espuma: {
    ancho: 44,
    dibujo: (
      <>
        <g className="bot-burbujas">
          <circle cx="-7" cy="-138" r="4" fill="#fff" stroke="#E8C6CC" strokeWidth="1.5" style={{ "--b": 0 } as CSSProperties} />
          <circle cx="6" cy="-146" r="3" fill="#fff" stroke="#E8C6CC" strokeWidth="1.5" style={{ "--b": 1 } as CSSProperties} />
          <circle cx="-1" cy="-157" r="4.6" fill="#fff" stroke="#E8C6CC" strokeWidth="1.5" style={{ "--b": 2 } as CSSProperties} />
        </g>
        <path d="M -14 -22 L -21 -120 L 21 -120 L 14 -22 Z" fill="#F0D3D8" strokeLinejoin="round" />
        <rect x="-23" y="-127" width="46" height="9" rx="2.5" fill="#E8C6CC" />
        <rect x="-15" y="-22" width="30" height="22" rx="5" fill="#C68A95" />
        <Brillo d="M -15.5 -110 L -12 -36" />
        <Cara y={-80} mejilla="#C68A95" />
      </>
    ),
  },
  tonico: {
    ancho: 36,
    dibujo: (
      <>
        <rect x="-18" y="-150" width="36" height="150" rx="13" fill="#DCE8DC" />
        <path d="M -18 -50 H 18 V -13 Q 18 0 5 0 H -5 Q -18 0 -18 -13 Z" fill="#C6DAC7" />
        <rect x="-7" y="-162" width="14" height="14" fill="#DCE8DC" />
        <rect x="-10" y="-180" width="20" height="21" rx="4" fill="#7FA882" />
        <rect x="-13" y="-116" width="26" height="50" rx="7" fill="#FBFAF8" opacity="0.85" />
        <Brillo d="M -14 -138 V -24" />
        <Cara y={-99} sep={6} />
      </>
    ),
  },
  serum: {
    ancho: 42,
    dibujo: (
      <>
        <path
          d="M -6 -108 V -116 C -9 -122 -10 -128 -8 -134 C -5 -142 5 -142 8 -134 C 10 -128 9 -122 6 -116 V -108 Z"
          fill="#E8C6CC"
        />
        <rect x="-10" y="-108" width="20" height="16" rx="3" fill="#5B7E64" />
        <rect x="-21" y="-94" width="42" height="94" rx="15" fill="#D8A7B1" />
        <Brillo d="M -14 -82 V -28" />
        <Cara y={-60} mejilla="#B57885" />
        <path d="M 0 -18 C -2 -22 -8 -22 -8 -27 C -8 -30 -4 -32 0 -28 C 4 -32 8 -30 8 -27 C 8 -22 2 -22 0 -18 Z" fill="#FBFAF8" opacity="0.9" />
      </>
    ),
  },
  contorno: {
    ancho: 32,
    dibujo: (
      <>
        <path d="M -10 -18 L -15 -102 L 15 -102 L 10 -18 Z" fill="#FBFAF8" stroke="#E8C6CC" strokeWidth="2" strokeLinejoin="round" />
        <rect x="-17" y="-109" width="34" height="8" rx="2.5" fill="#E8C6CC" />
        <rect x="-10" y="-18" width="20" height="18" rx="4" fill="#B8B1AE" />
        <rect x="-6" y="-15" width="3" height="12" rx="1.5" fill="#fff" opacity="0.6" />
        <Cara y={-66} sep={6} pestanas />
      </>
    ),
  },
  crema: {
    ancho: 64,
    dibujo: (
      <>
        <rect x="-30" y="-50" width="60" height="50" rx="13" fill="#FBFAF8" stroke="#E8C6CC" strokeWidth="2" />
        <g className="bot-tapa">
          <rect x="-33" y="-70" width="66" height="22" rx="8" fill="#D8A7B1" />
          <rect x="-25" y="-65" width="20" height="4" rx="2" fill="#fff" opacity="0.45" />
        </g>
        <Cara y={-29} sep={8} />
      </>
    ),
  },
  protector: {
    ancho: 44,
    dibujo: (
      <>
        <path d="M -14 -24 L -21 -128 L 21 -128 L 14 -24 Z" fill="#F3EBDD" strokeLinejoin="round" />
        <rect x="-23" y="-135" width="46" height="9" rx="2.5" fill="#EBDDC2" />
        <rect x="-15" y="-24" width="30" height="24" rx="5" fill="#5B7E64" />
        <g transform="translate(0 -104)">
          <g className="bot-sol">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <line key={a} x1="0" y1="-9.5" x2="0" y2="-13.5" stroke="#C68A95" strokeWidth="2" strokeLinecap="round" transform={`rotate(${a})`} />
            ))}
            <circle r="6.5" fill="#D8A7B1" />
          </g>
        </g>
        <Brillo d="M -15.5 -116 L -12 -40" />
        <Cara y={-72} />
      </>
    ),
  },
};

const ESTANTE: PasoId[] = ["aceite", "espuma", "tonico", "serum", "contorno", "crema", "protector"];

// Un frasco suelto (para el lado de cada paso). Todos comparten la misma escala, así se ve que la
// crema es un pote bajito y el tónico, una botella alta.
export function Botella({ paso, className }: { paso: PasoId; className?: string }) {
  const forma = DIBUJOS[paso];
  if (!forma) return null;
  return (
    <svg
      className={className}
      style={{ "--i": ESTANTE.indexOf(paso) } as CSSProperties}
      viewBox="-40 -186 80 192"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="0" cy="1" rx={forma.ancho / 2 + 4} ry="4" fill={OJOS} opacity="0.1" />
      <g className="bot-mece">{forma.dibujo}</g>
    </svg>
  );
}

const DESTELLOS: [number, number, number, string][] = [
  [92, 100, 1, "#D8A7B1"],
  [246, 78, 0.8, "#7FA882"],
  [392, 104, 1.1, "#E8C6CC"],
  [526, 126, 0.9, "#C68A95"],
];

// La portada: los 7 frascos entran uno por uno a un estante, en el orden en que se usan, cada
// uno con su numerito colgando.
export default function EstanteRutina({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 54 560 262" aria-hidden="true" focusable="false">
      {DESTELLOS.map(([x, y, s, color], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <path
            className="rut-destello"
            style={{ "--i": i } as CSSProperties}
            d="M 0 -8 L 2 -2 L 8 0 L 2 2 L 0 8 L -2 2 L -8 0 L -2 -2 Z"
            fill={color}
          />
        </g>
      ))}

      <rect x="20" y="268" width="520" height="7" rx="3.5" fill={OJOS} opacity="0.06" />
      <rect className="rut-tabla" x="14" y="252" width="532" height="15" rx="7.5" fill="#E6D3C3" />
      <rect className="rut-tabla-luz" x="22" y="253" width="516" height="3" rx="1.5" fill="#F4E9DF" />

      {ESTANTE.map((paso, i) => {
        const forma = DIBUJOS[paso];
        if (!forma) return null;
        const x = 52 + i * 75;
        const ultimo = i === ESTANTE.length - 1;
        return (
          <g key={paso}>
            <g transform={`translate(${x} 266)`}>
              <g className="rut-etq" style={{ "--i": i } as CSSProperties}>
                <g className="rut-etq-mece">
                  <line x1="0" y1="0" x2="0" y2="10" stroke={ultimo ? "#7FA882" : "#C68A95"} strokeWidth="1.3" />
                  <circle cy="21.5" r="11" fill="#FBFAF8" stroke={ultimo ? "#7FA882" : "#E8C6CC"} strokeWidth="1.6" />
                  <text
                    y="26"
                    textAnchor="middle"
                    fontSize="12.5"
                    fontFamily="'Playfair Display', serif"
                    fill={ultimo ? "#5B7E64" : "#C68A95"}
                  >
                    {i + 1}
                  </text>
                </g>
              </g>
            </g>
            <g transform={`translate(${x} 252)`}>
              <ellipse className="bot-sombra" style={{ "--i": i } as CSSProperties} cx="0" cy="1" rx={forma.ancho / 2 + 4} ry="4" fill={OJOS} opacity="0.1" />
              <g className="bot" style={{ "--i": i } as CSSProperties}>
                <g className="bot-mece">{forma.dibujo}</g>
              </g>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
