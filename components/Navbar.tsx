"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCartStore } from "@/store/cartStore";
import { useThemeStore } from "@/store/themeStore";
import { navidadActiva } from "@/lib/navidad";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { open, totalItems } = useCartStore();
  const count = totalItems();
  const { dark, toggle } = useThemeStore();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className={`navbar${scrolled ? " scrolled" : ""}`} id="navbar">
      <div className="container nav-wrapper">
        <a href="/#inicio" className="logo" style={{ display: "flex", alignItems: "center", gap: 10, whiteSpace: "nowrap" }}>
          <img src="/logo-pa.jpg" alt="Piel de Ángel" style={{ height: 40, width: 40, objectFit: "contain", borderRadius: 4, flexShrink: 0 }} />
          Piel de <span>Ángel</span>
        </a>

        <ul className={`nav-links${menuOpen ? " active" : ""}`} id="navLinks">
          {["inicio", "productos", "servicios", "promociones", "nosotros"].map((id) => (
            <li key={id}>
              <a
                href={`/#${id}`}
                onClick={closeMenu}
                style={{ textTransform: "capitalize" }}
              >
                {id === "productos" ? "Tienda" : id === "promociones" ? "Promos" : id.charAt(0).toUpperCase() + id.slice(1)}
              </a>
            </li>
          ))}
          {navidadActiva() && (
            <li>
              <Link href="/regalos-navidad" onClick={closeMenu} className="nav-navidad" style={{ textTransform: "capitalize" }}>
                Regalos
              </Link>
            </li>
          )}

          {/* Extras visibles solo en el menú móvil */}
          <li className="mobile-menu-extras">
            <a href="/#productos" onClick={closeMenu} className="nav-cta mobile-cta">
              <i className="fa-solid fa-bag-shopping" /> Tienda
            </a>
            <div className="mobile-menu-icons">
              <button className="theme-toggle" onClick={toggle} aria-label={dark ? "Modo claro" : "Modo oscuro"}>
                <i className={`fa-solid ${dark ? "fa-sun" : "fa-moon"}`} />
              </button>
              <button className="cart-toggle" onClick={() => { open(); closeMenu(); }} aria-label="Abrir carrito">
                <i className="fa-solid fa-bag-shopping" />
                <span className={`cart-badge${count > 0 ? " active" : ""}`}>{count}</span>
              </button>
            </div>
          </li>
        </ul>

        <div className="nav-actions">
          <a href="/#productos" className="nav-cta">
            <i className="fa-solid fa-bag-shopping" /> Tienda
          </a>
          <button
            className="theme-toggle desktop-only"
            onClick={toggle}
            aria-label={dark ? "Modo claro" : "Modo oscuro"}
          >
            <i className={`fa-solid ${dark ? "fa-sun" : "fa-moon"}`} />
          </button>
          <button
            className="cart-toggle desktop-only"
            onClick={open}
            aria-label="Abrir carrito"
          >
            <i className="fa-solid fa-bag-shopping" />
            <span className={`cart-badge${count > 0 ? " active" : ""}`}>
              {count}
            </span>
          </button>
          <button
            className="menu-toggle"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Menú"
          >
            <i className={`fa-solid ${menuOpen ? "fa-xmark" : "fa-bars"}`} />
          </button>
        </div>
      </div>
    </nav>
  );
}
