import { Fragment } from "react";
import Link from "next/link";
import BotonPack from "./BotonPack";
import { formatPrecio } from "@/data/productos";
import { GRATIS_SANTIAGO } from "@/lib/pricing";
import type { PackArmado } from "@/lib/packs";

// Un pack: arriba la suma "producto + producto + producto", luego cada paso en el orden en que se
// usa (en las rutinas) o lo que trae (en los regalos), y el total con el botón para llevarlo entero.
export default function PackCard({ pack, tipo }: { pack: PackArmado; tipo: "rutina" | "regalo" }) {
  const conStock = pack.items.filter((i) => i.producto.stock > 0);
  const Lista = tipo === "rutina" ? "ol" : "ul";
  // En las rutinas, cada producto lleva su número dentro del pack (1, 2, 3…); los extras, un "+".
  let n = 0;
  const orden = pack.items.map((it) => (it.numero ? String(++n) : "+"));

  return (
    <article className={`pack pack-${tipo}`} id={pack.slug}>
      {tipo === "regalo" && (
        <svg className="pack-lazo" viewBox="0 0 60 44" aria-hidden="true" focusable="false">
          <path d="M28 20 L19 42 L25 38.5 L28.5 44 L31 21 Z" fill="#B57885" />
          <path d="M32 20 L41 42 L35 38.5 L31.5 44 L29 21 Z" fill="#B57885" />
          <path d="M30 18 C 18 1, 1 6, 7 18 C 11 26, 23 23, 30 18 Z" fill="#C68A95" />
          <path d="M30 18 C 42 1, 59 6, 53 18 C 49 26, 37 23, 30 18 Z" fill="#C68A95" />
          <path d="M30 18 C 21 8, 11 9, 12 16" fill="none" stroke="#E8C6CC" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M30 18 C 39 8, 49 9, 48 16" fill="none" stroke="#E8C6CC" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="30" cy="19" r="5.5" fill="#D8A7B1" />
        </svg>
      )}
      <div className="pack-cabeza">
        <h3>{pack.nombre}</h3>
        <p className="pack-para">{pack.para}</p>
      </div>

      <div className="pack-suma" aria-hidden="true">
        {pack.items.map((it, i) => (
          <Fragment key={`${it.producto.id}-${i}`}>
            {i > 0 && <span className="pack-mas">+</span>}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={it.producto.img} alt="" loading="lazy" decoding="async" className={it.producto.stock > 0 ? "" : "agotado"} />
          </Fragment>
        ))}
      </div>

      {pack.evita && (
        <p className="pack-evita">
          {tipo === "rutina" && <strong>Para evitar: </strong>}
          {pack.evita}
        </p>
      )}

      <Lista className="pack-pasos">
        {pack.items.map((it, i) => {
          const agotado = it.producto.stock <= 0;
          return (
            <li key={`${it.producto.id}-${i}`} className={agotado ? "agotado" : undefined}>
              <span className="pack-foto">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={it.producto.img} alt="" loading="lazy" decoding="async" />
                {tipo === "rutina" && (
                  <span className="pack-n" aria-hidden="true">
                    {orden[i]}
                  </span>
                )}
              </span>
              <div>
                <span className="pack-paso">{it.nombrePaso}</span>
                <Link href={it.producto.url} className="pack-producto">
                  {it.producto.nombre}
                </Link>
                <span className="pack-precio">
                  {it.producto.precio < it.producto.precioNormal && <s>{formatPrecio(it.producto.precioNormal)}</s>}{" "}
                  {formatPrecio(it.producto.precio)}
                  {agotado && <em> · Agotado por ahora</em>}
                </span>
                <p className="pack-porque">
                  {it.porque}
                  {tipo === "rutina" && <span className="pack-cuando"> {it.cuando}.</span>}
                </p>
              </div>
            </li>
          );
        })}
      </Lista>

      <div className="pack-pie">
        <div className="pack-total">
          <span>{conStock.length === pack.items.length ? "Total del pack" : `Total de los ${conStock.length} disponibles`}</span>
          <strong>{formatPrecio(pack.total)}</strong>
          {pack.total >= GRATIS_SANTIAGO && <small>Con envío gratis en Santiago</small>}
        </div>
        <BotonPack ids={conStock.map((i) => i.producto.id)} nombre={pack.nombre} todos={conStock.length === pack.items.length} />
      </div>
    </article>
  );
}
