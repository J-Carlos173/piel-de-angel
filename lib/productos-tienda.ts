import { getPublishedProducts } from "@/lib/products-db";
import { mapProduct } from "@/lib/medusa";
import type { Producto } from "@/data/productos";

/** Los productos publicados, ya listos para la tienda. Si la base falla, lista vacía. */
export async function productosTienda(): Promise<Producto[]> {
  try {
    return (await getPublishedProducts()).map(mapProduct);
  } catch {
    return [];
  }
}
