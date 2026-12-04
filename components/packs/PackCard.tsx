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
