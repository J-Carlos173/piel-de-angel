"use client";

import { useCartStore } from "@/store/cartStore";

export default function BotonPack({ ids, nombre, todos }: { ids: string[]; nombre: string; todos: boolean }) {
  const addVarios = useCartStore((s) => s.addVarios);
  return (
    <button type="button" className="pack-boton" onClick={() => addVarios(ids, nombre)}>
      <i className="fa-solid fa-bag-shopping" aria-hidden="true" />{" "}
      {todos ? "Agregar el pack al carrito" : `Agregar los ${ids.length} disponibles`}
    </button>
  );
}
