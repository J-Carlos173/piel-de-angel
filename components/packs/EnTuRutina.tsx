import Link from "next/link";
import { PASOS, ORDEN_RUTINA, vecinosDePaso, type PasoId } from "@/data/rutinas";

// Dónde va un producto dentro de la rutina. Sin hooks: sirve en la ventana del producto de la
// tienda (cliente) y en su página (servidor).
export default function EnTuRutina({ paso, compacto = false }: { paso: PasoId; compacto?: boolean }) {
  const info = PASOS[paso];
  const { antes, despues } = vecinosDePaso(paso);
  return (
    <div className={`en-rutina${compacto ? " compacto" : ""}`}>
      <p className="en-rutina-titulo">
        {info.numero ? (
          <>
            <span className="en-rutina-num">{info.numero}</span> Paso {info.numero} de {ORDEN_RUTINA.length} en tu rutina:{" "}
            <strong>{info.nombre.toLowerCase()}</strong>
          </>
        ) : paso === "set" ? (
          <>
            <span className="en-rutina-num">
              <i className="fa-solid fa-layer-group" aria-hidden="true" />
            </span>{" "}
            Es un <strong>set de rutina</strong>: trae varios pasos juntos
          </>
        ) : (
          <>
            <span className="en-rutina-num extra">+</span> Extra de tu rutina: <strong>{info.nombre.toLowerCase()}</strong>
          </>
        )}
      </p>
      <p className="en-rutina-cuando">{info.cuando}. {info.porque}</p>
      {(antes || despues) && (
        <ul className="en-rutina-orden">
          {antes && (
            <li>
              <span>Antes</span> {PASOS[antes].nombre}
            </li>
          )}
          {despues && (
            <li>
              <span>Después</span> {PASOS[despues].nombre}
            </li>
          )}
        </ul>
      )}
      <Link href="/rutina-skincare-coreana" className="en-rutina-link">
        Ver la rutina completa en orden
      </Link>
    </div>
  );
}
