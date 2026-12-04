"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchProductos } from "@/lib/medusa";
import { useProductsStore } from "@/store/productsStore";
import ProductCard from "./ProductCard";
import { useReveal } from "@/hooks/useReveal";
import type { Producto } from "@/data/productos";
import { navidadActiva } from "@/lib/navidad";

type GridSize = "compact" | "mini";

type TiendaTexto = { eyebrow: string; titleLine1: string; titleItalic: string; subtitle: string };

const TEXTO_DEFAULT: TiendaTexto = {
  eyebrow: "Nuestra Tienda",
  titleLine1: "Skincare",
  titleItalic: "Premium",
  subtitle:
    "Una selección curada de cosmética de alta gama para que cada día sea un ritual de cuidado. Compra fácil y rápido por WhatsApp.",
};

// `inicial` llega del servidor (app/page.tsx) con los productos reales, para que el HTML que lee
// Google ya los traiga. Antes se partía de productos de ejemplo con fotos de Unsplash.
const SIN_PRODUCTOS: Producto[] = [];

export default function Productos({ inicial = SIN_PRODUCTOS }: { inicial?: Producto[] }) {
  const { setProducts } = useProductsStore();
  const [allProducts, setAllProducts] = useState<Producto[]>(inicial);
  const [activeTab, setActiveTab] = useState("Todos");
  const [gridSize, setGridSize] = useState<GridSize>("compact");
  const [texto, setTexto] = useState<TiendaTexto>(TEXTO_DEFAULT);
  const ref = useReveal([allProducts, activeTab]);

  useEffect(() => {
    if (inicial.length > 0) {
      setProducts(inicial);
      return;
    }
    // Respaldo: si el servidor no pudo leer la base, se piden desde el navegador como antes.
    fetchProductos().then((remote) => {
      if (remote.length > 0) {
        setProducts(remote);
        setAllProducts(remote);
      }
    });
  }, [inicial, setProducts]);

  useEffect(() => {
    fetch("/api/content/tienda")
      .then((r) => r.json())
      .then((data) => { if (data.contenido) setTexto(data.contenido); })
      .catch(() => {});
  }, []);

  const categorias = ["Todos", ...Array.from(new Set(allProducts.map((p) => p.categoria))).filter(Boolean)];
  const visible = activeTab === "Todos" ? allProducts : allProducts.filter((p) => p.categoria === activeTab);

  return (
    <section className="productos" id="productos" ref={ref}>
      <div className="container">
        <div className="section-header reveal">
          <span className="eyebrow">{texto.eyebrow}</span>
          <h2 className="section-title">
            {texto.titleLine1} <em>{texto.titleItalic}</em>
          </h2>
          <p className="section-subtitle">{texto.subtitle}</p>
        </div>

        <div className="tienda-guia reveal">
          <Link href="/rutina-skincare-coreana">
            <i className="fa-solid fa-list-ol" aria-hidden="true" />
            <span>
              <strong>¿No sabes en qué orden se usan?</strong> Mira las rutinas paso a paso
            </span>
          </Link>
          {navidadActiva() && (
            <Link href="/regalos-navidad" className="tienda-guia-navidad">
              <i className="fa-solid fa-gift" aria-hidden="true" />
              <span>
                <strong>Regalos de Navidad</strong> Packs listos y amigo secreto
              </span>
            </Link>
          )}
        </div>

        <div className="productos-toolbar reveal">
          <div className="productos-tabs">
            {categorias.map((cat) => (
              <button
                key={cat}
                className={`tab-btn${activeTab === cat ? " active" : ""}`}
                onClick={() => setActiveTab(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="grid-size-toggle">
            <button
              className={`grid-size-btn${gridSize === "compact" ? " active" : ""}`}
              onClick={() => setGridSize("compact")}
              title="Vista compacta"
            >
              <i className="fa-solid fa-border-all" />
            </button>
            <button
              className={`grid-size-btn${gridSize === "mini" ? " active" : ""}`}
              onClick={() => setGridSize("mini")}
              title="Vista mini"
            >
              <i className="fa-solid fa-grip" />
            </button>
          </div>
        </div>

        <div className={`productos-grid ${gridSize}`}>
          {visible.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
