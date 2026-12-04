import type { CSSProperties } from "react";

// Árbol de Navidad dibujado con los colores de la marca: crece al cargar, se le prenden las luces,
// brilla la estrella y abajo esperan dos regalos. Decorativo (aria-hidden).
const LUCES: [number, number, string][] = [
  [118, 116, "#FBFAF8"],
  [150, 126, "#E8C6CC"],
  [182, 114, "#FBFAF8"],
  [96, 186, "#E8C6CC"],
  [128, 198, "#FBFAF8"],
  [168, 199, "#E8C6CC"],
  [205, 186, "#FBFAF8"],
  [76, 264, "#FBFAF8"],
  [112, 280, "#E8C6CC"],
  [152, 286, "#FBFAF8"],
  [192, 280, "#E8C6CC"],
  [226, 264, "#FBFAF8"],
];

const BOLAS: [number, number, number, string][] = [
  [135, 150, 7, "#C68A95"],
  [178, 160, 6, "#E8C6CC"],
  [108, 232, 8, "#E8C6CC"],
  [150, 246, 7, "#C68A95"],
  [196, 236, 8, "#C68A95"],
];

export default function ArbolNavidad({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 300 380" aria-hidden="true" focusable="false">
      <ellipse cx="150" cy="352" rx="128" ry="12" fill="rgba(0,0,0,0.18)" />
      <rect x="138" y="292" width="24" height="40" rx="4" fill="#8A6F5E" />

      <g className="arbol-piso arbol-piso-3">
        <path d="M150 150 C 126 200, 88 248, 50 282 Q 150 308 250 282 C 212 248, 174 200, 150 150 Z" fill="#5B7E64" />
      </g>
      <g className="arbol-piso arbol-piso-2">
        <path d="M150 94 C 130 134, 102 172, 72 200 Q 150 222 228 200 C 198 172, 170 134, 150 94 Z" fill="#6E9474" />
      </g>
      <g className="arbol-piso arbol-piso-1">
        <path d="M150 46 C 136 78, 114 106, 92 128 Q 150 144 208 128 C 186 106, 164 78, 150 46 Z" fill="#7FA882" />
      </g>

      <g className="arbol-guirnalda" fill="none" stroke="#FBFAF8" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" strokeDasharray="0.5 7">
        <path d="M104 112 Q 150 134 198 110" />
        <path d="M84 182 Q 150 212 216 180" />
        <path d="M64 258 Q 150 296 238 256" />
      </g>

      {BOLAS.map(([x, y, rr, c], i) => (
        <circle key={`b${i}`} className="arbol-bola" cx={x} cy={y} r={rr} fill={c} style={{ "--i": i } as CSSProperties} />
      ))}

      {LUCES.map(([x, y, c], i) => (
        <circle key={`l${i}`} className="arbol-luz" cx={x} cy={y} r="3.6" fill={c} style={{ "--i": i } as CSSProperties} />
      ))}

      <g className="arbol-estrella">
        <path
          d="M150 14 L156.5 29 L172 30.5 L160 41 L163.8 56.5 L150 48.3 L136.2 56.5 L140 41 L128 30.5 L143.5 29 Z"
          fill="#FBFAF8"
          stroke="#E8C6CC"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </g>

      <g className="arbol-regalos">
        <rect x="70" y="306" width="54" height="44" rx="5" fill="#C68A95" />
        <rect x="93" y="306" width="8" height="44" fill="#FBFAF8" opacity="0.85" />
        <rect x="70" y="322" width="54" height="7" fill="#FBFAF8" opacity="0.85" />
        <path d="M97 306 C 84 292, 78 304, 97 306 C 110 292, 116 304, 97 306 Z" fill="none" stroke="#FBFAF8" strokeWidth="3" />
        <rect x="178" y="318" width="46" height="32" rx="5" fill="#E8C6CC" />
        <rect x="197" y="318" width="7" height="32" fill="#C68A95" />
        <path d="M200 318 C 190 307, 185 316, 200 318 C 210 307, 215 316, 200 318 Z" fill="none" stroke="#C68A95" strokeWidth="3" />
      </g>
    </svg>
  );
}
