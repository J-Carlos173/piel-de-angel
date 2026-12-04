"use client";

import { useEffect } from "react";
import { useProductsStore } from "@/store/productsStore";
import type { Producto } from "@/data/productos";

// El carrito busca cada producto en useProductsStore, que parte con productos de ejemplo: las
// páginas que venden fuera del inicio le pasan aquí la lista real (la completa, porque al cargarla
// se quitan del carrito los productos que no están en ella).
export default function CargarProductos({ productos }: { productos: Producto[] }) {
  const setProducts = useProductsStore((s) => s.setProducts);
  useEffect(() => {
    if (productos.length > 0) setProducts(productos);
  }, [productos, setProducts]);
  return null;
}
