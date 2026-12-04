import { PASOS, type Pack, type PasoId } from "@/data/rutinas";
import { precioFinal, type Producto } from "@/data/productos";
import { slugProducto } from "@/lib/slug";

// Arma un pack con los productos de hoy: en cada paso, la primera opción publicada y con stock
// (si ninguna tiene stock, la primera publicada, que se muestra como agotada). Sin acceso a la
// base: recibe la lista ya leída, así sirve igual en el servidor y en el navegador.

export type ItemPack = {
  paso: PasoId;
  numero?: number;
  nombrePaso: string;
  cuando: string;
  porque: string;
  producto: {
    id: string;
    nombre: string;
    img: string;
    precio: number;
    precioNormal: number;
    stock: number;
    url: string;
  };
};

export type PackArmado = {
  slug: string;
  nombre: string;
  para: string;
  evita?: string;
  items: ItemPack[];
  /** Suma de los productos con stock. */
  total: number;
  disponibles: number;
};

export function armarPack(pack: Pack, productos: Producto[]): PackArmado | null {
  const items: ItemPack[] = [];
  for (const p of pack.pasos) {
    const candidatos = p.opciones
      .map((id) => productos.find((x) => x.id === id))
      .filter((x): x is Producto => Boolean(x));
    const elegido = candidatos.find((x) => x.stock > 0) ?? candidatos[0];
    if (!elegido) continue;
    const info = PASOS[p.paso];
    items.push({
      paso: p.paso,
      numero: info.numero,
      nombrePaso: info.nombre,
      cuando: info.cuando,
      porque: p.porque ?? info.porque,
      producto: {
        id: elegido.id,
        nombre: elegido.nombre,
        img: elegido.img,
        precio: precioFinal(elegido),
        precioNormal: elegido.precio,
        stock: elegido.stock,
        url: `/producto/${slugProducto(elegido.nombre, elegido.id)}`,
      },
    });
  }
  const conStock = items.filter((i) => i.producto.stock > 0);
  // Un pack con menos de dos productos disponibles ya no es un pack: no se muestra.
  if (conStock.length < 2) return null;
  return {
    slug: pack.slug,
    nombre: pack.nombre,
    para: pack.para,
    evita: pack.evita,
    items,
    total: conStock.reduce((s, i) => s + i.producto.precio, 0),
    disponibles: conStock.length,
  };
}

/** Packs en los que aparece hoy un producto (para su página). */
export function packsConProducto(packs: Pack[], productos: Producto[], id: string): PackArmado[] {
  return packs
    .map((p) => armarPack(p, productos))
    .filter((p): p is PackArmado => Boolean(p && p.items.some((i) => i.producto.id === id)));
}
