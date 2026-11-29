"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useThemeStore } from "@/store/themeStore";
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from "recharts";

const MONO: React.CSSProperties = { fontFamily: "Montserrat, sans-serif" };

function fmtPrecio(n: number) {
  return "$" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

type NavItem = { icon: string; label: string; href: string; external?: boolean };
type NavGroup = { label: string; items: NavItem[] };

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Principal",
    items: [
      { icon: "fa-house", label: "Inicio", href: "/admin" },
      { icon: "fa-bag-shopping", label: "Órdenes", href: "/admin/ordenes" },
      { icon: "fa-calendar-days", label: "Agenda", href: "/admin/agenda" },
    ],
  },
  {
    label: "Catálogo",
    items: [
      { icon: "fa-box-open", label: "Productos", href: "/admin/productos" },
      { icon: "fa-spa", label: "Servicios", href: "/admin/servicios" },
    ],
  },
  {
    label: "Marketing",
    items: [
      { icon: "fa-tag", label: "Promociones", href: "/admin/promos" },
      { icon: "fa-gift", label: "Concursos y avisos", href: "/admin/promos-web" },
      { icon: "fa-heart", label: "Reseñas", href: "/admin/reviews" },
      { icon: "fa-lightbulb", label: "Consejos de piel", href: "/admin/consejos" },
    ],
  },
  {
    label: "Contenido",
    items: [
      { icon: "fa-pen-to-square", label: "Editor Web", href: "/admin/contenido" },
      { icon: "fa-wand-magic-sparkles", label: "Asistente IA", href: "/admin/pedidos" },
      { icon: "fa-palette", label: "Diseños de Fondo", href: "/admin/fondos" },
    ],
  },
  {
    label: "Negocio",
    items: [
      { icon: "fa-chart-pie", label: "Reportes", href: "/admin/ventas" },
      { icon: "fa-chart-line", label: "Visitas", href: "/admin/analytics" },
      { icon: "fa-list-check", label: "Tareas y notas", href: "/admin/tareas" },
      { icon: "fa-bell", label: "Notificaciones", href: "/admin/notificaciones" },
      { icon: "fa-key", label: "Contraseña", href: "/admin/password" },
    ],
  },
];

type Highlight = {
  icon: string;
  title: string;
  desc: string;
  stat?: string;
  href: string;
};

export type Dia = { fecha: string; n: number };
export type Venta = { fecha: string; monto: number };

// ── Fechas (texto AAAA-MM-DD en hora de Chile, calculado en el servidor) ─────
function sumarDias(fecha: string, dias: number) {
  const d = new Date(fecha + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}
function fmtCorta(fecha: string) {
  return new Date(fecha + "T12:00:00").toLocaleDateString("es-CL", { weekday: "short", day: "numeric" });
}

type Tema = { dark: boolean; cardBg: string; border: string; textMain: string; textMuted: string };

// "↑ 25% más que la semana pasada (8)": la flecha va acompañada de palabras, no solo de color.
function comparar(ahora: number, antes: number): string {
  if (ahora === antes) return antes === 0 ? "Igual que la semana pasada" : `Igual que la semana pasada (${antes})`;
  if (antes === 0) return "La semana pasada: 0";
  const pct = Math.round(((ahora - antes) / antes) * 100);
  return pct > 0
    ? `↑ ${pct}% más que la semana pasada (${antes})`
    : `↓ ${Math.abs(pct)}% menos que la semana pasada (${antes})`;
}

function TarjetaSemana({ t, icono, titulo, valor, comparacion, extra, enlace, onClick }: {
  t: Tema; icono: string; titulo: string; valor: string; comparacion: string; extra?: string; enlace: string; onClick: () => void;
}) {
  return (
    <button
      className="pda-card"
      onClick={onClick}
      style={{
        background: t.cardBg, border: `1.5px solid ${t.border}`,
        boxShadow: t.dark ? "none" : "0 2px 10px rgba(110,103,101,0.06)",
        flexDirection: "column", alignItems: "flex-start", gap: 6,
      }}
    >
      <span style={{ fontSize: 12, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.12em", ...MONO }}>
        <i className={icono} style={{ color: "#C68A95", marginRight: 8 }} />
        {titulo}
      </span>
      <span style={{ marginTop: 2, fontSize: 34, fontWeight: 700, color: t.textMain, ...MONO, fontVariantNumeric: "tabular-nums" }}>{valor}</span>
      <span style={{ fontSize: 13, color: t.textMain, fontFamily: "Georgia, serif" }}>{comparacion}</span>
      {extra && <span style={{ fontSize: 12.5, color: t.textMuted, fontFamily: "Georgia, serif" }}>{extra}</span>}
      <span style={{ marginTop: 6, fontSize: 12.5, color: "#C68A95", fontWeight: 600, ...MONO }}>{enlace} →</span>
    </button>
  );
}

function TooltipDia({ t, active, payload, label }: { t: Tema; active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: t.cardBg, border: `1px solid ${t.border}`, borderRadius: 10, padding: "6px 12px", boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }}>
      <p style={{ margin: 0, fontSize: 12, color: t.textMuted, ...MONO }}>{label}</p>
      <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: t.textMain, ...MONO }}>{payload[0].value} visitas</p>
    </div>
  );
}

type Aviso = { texto: string; enlace: string; href: string; icono: string };

export default function DashboardClient({
  hoy, ventas, visitas, clics, tareasPendientes, resenasPendientes,
}: {
  hoy: string;
  ventas: Venta[];
  visitas: Dia[];
  clics: Dia[];
  tareasPendientes: number;
  resenasPendientes: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { dark, toggle } = useThemeStore();
  const [navOpen, setNavOpen] = useState(false);

  const bg = dark ? "#17111450" : "#FBFAF8";
  const cardBg = dark ? "rgba(42,28,34,0.95)" : "#ffffff";
  const border = dark ? "#3a2830" : "#ecddd9";
  const textMain = dark ? "#f0dde6" : "#2e1e24";
  const textMuted = dark ? "#b39aa4" : "#7d6669";
  const t: Tema = { dark, cardBg, border, textMain, textMuted };

  // Esta semana = hoy y los 6 días anteriores; la anterior = los 7 días previos.
  const inicioSemana = sumarDias(hoy, -6);
  const inicioAnterior = sumarDias(hoy, -13);
  const enSemana = (f: string) => f >= inicioSemana && f <= hoy;
  const enAnterior = (f: string) => f >= inicioAnterior && f < inicioSemana;
  const suma = (filas: Dia[], dentro: (f: string) => boolean) =>
    filas.filter((x) => dentro(x.fecha)).reduce((s, x) => s + x.n, 0);

  const visitasSemana = suma(visitas, enSemana);
  const visitasAnterior = suma(visitas, enAnterior);
  const clicsSemana = suma(clics, enSemana);
  const clicsAnterior = suma(clics, enAnterior);
  const ventasSemana = ventas.filter((v) => enSemana(v.fecha));
  const montoSemana = ventasSemana.reduce((s, v) => s + v.monto, 0);
  const montoAnterior = ventas.filter((v) => enAnterior(v.fecha)).reduce((s, v) => s + v.monto, 0);
  const mes = hoy.slice(0, 7);
  const ventasMes = ventas.filter((v) => v.fecha.startsWith(mes));
  const montoMes = ventasMes.reduce((s, v) => s + v.monto, 0);

  const porDia: Record<string, number> = {};
  for (const v of visitas) porDia[v.fecha] = v.n;
  const serie: { nombre: string; Visitas: number }[] = [];
  for (let d = inicioAnterior; d <= hoy; d = sumarDias(d, 1)) serie.push({ nombre: fmtCorta(d), Visitas: porDia[d] ?? 0 });

  const comparacionVentas =
    montoSemana === montoAnterior
      ? `Igual que la semana pasada (${fmtPrecio(montoAnterior)})`
      : montoAnterior === 0
        ? "La semana pasada: $0"
        : `${montoSemana > montoAnterior ? "↑ Más" : "↓ Menos"} que la semana pasada (${fmtPrecio(montoAnterior)})`;

  const avisos: Aviso[] = [];
  if (tareasPendientes > 0) {
    avisos.push({
      texto: `Tienes ${tareasPendientes} ${tareasPendientes === 1 ? "tarea pendiente" : "tareas pendientes"}`,
      enlace: "Ver tareas", href: "/admin/tareas", icono: "fa-list-check",
    });
  }
  if (resenasPendientes > 0) {
    avisos.push({
      texto: resenasPendientes === 1 ? "Hay 1 reseña esperando tu aprobación" : `Hay ${resenasPendientes} reseñas esperando tu aprobación`,
      enlace: "Revisar", href: "/admin/reviews", icono: "fa-heart",
    });
  }

  const highlights: Highlight[] = [
    { icon: "fa-box-open", title: "Productos", desc: "Catálogo, stock, precios y fotos", href: "/admin/productos" },
    { icon: "fa-spa", title: "Servicios", desc: "Tratamientos, fotos y textos de cada página", href: "/admin/servicios" },
    { icon: "fa-chart-pie", title: "Visitas y WhatsApp", desc: "Quién entra a la web y quién te escribe", href: "/admin/analytics" },
    {
      icon: "fa-bag-shopping",
      title: "Ventas de la tienda",
      desc: `${ventasMes.length} ${ventasMes.length === 1 ? "venta" : "ventas"} este mes`,
      stat: fmtPrecio(montoMes),
      href: "/admin/ventas",
    },
    {
      icon: "fa-heart",
      title: "Reseñas",
      desc: resenasPendientes > 0 ? `${resenasPendientes} por aprobar` : "Opiniones de tus clientas",
      href: "/admin/reviews",
    },
    {
      icon: "fa-list-check",
      title: "Tareas y notas",
      desc: tareasPendientes === 1 ? "pendiente" : "pendientes",
      stat: String(tareasPendientes),
      href: "/admin/tareas",
    },
  ];

  async function handleLogout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    router.push("/admin/login");
  }

  function go(item: NavItem) {
    setNavOpen(false);
    if (item.external) { window.open(item.href, "_blank"); return; }
    router.push(item.href);
  }

  return (
    <div style={{ minHeight: "100vh", background: bg, fontFamily: "Georgia, serif" }}>
      <style>{`
        .pda-shell { display: flex; min-height: 100vh; }
        .pda-sidebar {
          width: 250px; flex-shrink: 0;
          display: flex; flex-direction: column;
          padding: 26px 18px;
          position: sticky; top: 0; height: 100vh; overflow-y: auto;
        }
        .pda-nav-item {
          display: flex; align-items: center; gap: 11px;
          padding: 10px 14px; border-radius: 10px;
          font-size: 13.5px; cursor: pointer; border: none; width: 100%;
          text-align: left; background: transparent;
          font-family: Montserrat, sans-serif;
          transition: background 0.15s ease;
        }
        .pda-nav-item i { width: 16px; text-align: center; font-size: 13px; }
        .pda-nav-item:hover { background: rgba(255,255,255,0.08); }
        .pda-nav-item.active { background: #ffffff; }
        .pda-group-label {
          font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase;
          font-family: Montserrat, sans-serif; opacity: 0.55;
          margin: 18px 0 6px 14px;
        }
        .pda-group-label:first-of-type { margin-top: 4px; }
        .pda-card {
          position: relative; text-align: left; width: 100%; cursor: pointer;
          border-radius: 16px; padding: 20px 22px;
          transition: box-shadow 0.25s ease, transform 0.25s ease;
          display: flex; align-items: center; gap: 16px;
        }
        .pda-card:hover { transform: translateY(-2px); }
        .pda-mobile-toggle { display: none; }
        @media (max-width: 860px) {
          .pda-shell { flex-direction: column; }
          .pda-sidebar { width: 100%; height: auto; position: relative; padding: 16px; }
          .pda-mobile-toggle { display: flex; }
          .pda-nav-wrap { display: none; }
          .pda-nav-wrap.open { display: block; margin-top: 14px; }
          .pda-main { padding: 24px 18px 60px !important; }
        }
      `}</style>

      <div className="pda-shell">
        {/* Sidebar */}
        <aside
          className="pda-sidebar"
          style={{
            background: dark
              ? "linear-gradient(165deg, #2a1c22 0%, #1c1318 100%)"
              : "linear-gradient(165deg, #4A2E3A 0%, #3A2530 100%)",
            color: "#f3e4e9",
          }}
        >
          <div style={{ padding: "4px 14px 20px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <p style={{ margin: 0, fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 22, color: "#fff" }}>
                Piel de Ángel
              </p>
              <p style={{ margin: "2px 0 0", fontSize: 11, opacity: 0.6, ...MONO }}>Panel de administración</p>
            </div>
            <button
              className="pda-mobile-toggle"
              onClick={() => setNavOpen((v) => !v)}
              style={{
                background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)",
                borderRadius: 8, padding: "8px 11px", color: "#f3e4e9", cursor: "pointer", alignItems: "center",
              }}
            >
              <i className={`fa-solid ${navOpen ? "fa-xmark" : "fa-bars"}`} />
            </button>
          </div>

          <nav className={`pda-nav-wrap${navOpen ? " open" : ""}`} style={{ flex: 1 }}>
            {NAV_GROUPS.map((group) => (
              <div key={group.label}>
                <p className="pda-group-label" style={{ color: "#f3e4e9" }}>{group.label}</p>
                {group.items.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <button
                      key={item.href}
                      className={`pda-nav-item${active ? " active" : ""}`}
                      onClick={() => go(item)}
                      style={{ color: active ? "#4A2E3A" : "#f3e4e9" }}
                    >
                      <i className={`fa-solid ${item.icon}`} />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            ))}

            <p className="pda-group-label" style={{ color: "#f3e4e9" }}>&nbsp;</p>
            <button className="pda-nav-item" onClick={() => window.open("/", "_blank")} style={{ color: "#f3e4e9" }}>
              <i className="fa-solid fa-globe" />
              Ver sitio
            </button>
          </nav>

          <button
            onClick={handleLogout}
            style={{
              marginTop: 16, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: 10, padding: "9px 14px", color: "#f3e4e9", fontSize: 12.5, cursor: "pointer",
              fontFamily: "Montserrat, sans-serif", display: "flex", alignItems: "center", gap: 8,
            }}
          >
            <i className="fa-solid fa-right-from-bracket" /> Cerrar sesión
          </button>
        </aside>

        {/* Main */}
        <main className="pda-main" style={{ flex: 1, padding: "40px 48px 70px", maxWidth: 980 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, marginBottom: 6 }}>
            <p style={{ margin: 0, color: textMuted, fontSize: 13, ...MONO }}>Hola, Tere</p>
            <button
              onClick={toggle}
              aria-label={dark ? "Modo claro" : "Modo oscuro"}
              style={{
                background: dark ? "rgba(255,255,255,0.07)" : "rgba(198,138,149,0.08)",
                border: `1.5px solid ${border}`, borderRadius: 12, padding: "9px 13px",
                color: dark ? "#c8a8b4" : "#C68A95", fontSize: 15, cursor: "pointer",
              }}
            >
              <i className={`fa-solid ${dark ? "fa-sun" : "fa-moon"}`} />
            </button>
          </div>

          <h1 style={{ margin: "0 0 4px", fontSize: 32, fontWeight: "normal", color: textMain, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
            Así va tu semana
          </h1>
          <p style={{ margin: "0 0 22px", fontSize: 13.5, color: textMuted }}>
            Últimos 7 días comparados con los 7 anteriores.
          </p>

          {/* Pendientes */}
          {avisos.map((x) => (
            <div
              key={x.href}
              style={{
                background: dark ? "rgba(196,154,74,0.12)" : "#FDF6E3",
                border: `1.5px solid ${dark ? "#5a4a2a" : "#EFE0B0"}`,
                borderRadius: 12, padding: "12px 18px", marginBottom: 12,
                display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap",
                color: dark ? "#e8cf8a" : "#6f5717", fontSize: 13.5,
              }}
            >
              <i className={`fa-solid ${x.icono}`} />
              <span style={{ flex: 1 }}>{x.texto}</span>
              <a onClick={() => router.push(x.href)} style={{ textDecoration: "underline", cursor: "pointer", fontWeight: 600 }}>
                {x.enlace}
              </a>
            </div>
          ))}

          {/* La semana en 3 cifras */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, margin: "10px 0 14px" }}>
            <TarjetaSemana
              t={t}
              icono="fa-solid fa-eye"
              titulo="Visitas a la web"
              valor={String(visitasSemana)}
              comparacion={comparar(visitasSemana, visitasAnterior)}
              enlace="Ver visitas"
              onClick={() => router.push("/admin/analytics")}
            />
            <TarjetaSemana
              t={t}
              icono="fa-brands fa-whatsapp"
              titulo="Clics en WhatsApp"
              valor={String(clicsSemana)}
              comparacion={comparar(clicsSemana, clicsAnterior)}
              extra="Personas que apretaron el botón para escribirte."
              enlace="Ver de dónde"
              onClick={() => router.push("/admin/analytics")}
            />
            <TarjetaSemana
              t={t}
              icono="fa-solid fa-bag-shopping"
              titulo="Ventas de la tienda"
              valor={fmtPrecio(montoSemana)}
              comparacion={comparacionVentas}
              extra={`${ventasSemana.length} ${ventasSemana.length === 1 ? "venta" : "ventas"} esta semana · ${fmtPrecio(montoMes)} en el mes`}
              enlace="Ver ventas"
              onClick={() => router.push("/admin/ventas")}
            />
          </div>

          {/* Visitas de las últimas 2 semanas */}
          <div style={{ background: cardBg, border: `1.5px solid ${border}`, borderRadius: 16, padding: "20px 22px 12px", marginBottom: 32 }}>
            <p style={{ margin: "0 0 2px", fontSize: 16, color: textMain, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
              Visitas de las últimas 2 semanas
            </p>
            <p style={{ margin: "0 0 10px", fontSize: 12.5, color: textMuted }}>Pasa el dedo o el mouse para ver cada día.</p>
            <ResponsiveContainer width="100%" height={130}>
              <AreaChart data={serie} margin={{ top: 6, right: 6, left: 6, bottom: 0 }}>
                <defs>
                  <linearGradient id="dashGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C68A95" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#C68A95" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="nombre" tick={{ fill: textMuted, fontSize: 10.5, fontFamily: "Montserrat, sans-serif" }} axisLine={false} tickLine={false} minTickGap={14} />
                <Tooltip content={<TooltipDia t={t} />} cursor={{ stroke: "#C68A95", strokeWidth: 1, strokeDasharray: "4 4" }} />
                <Area
                  type="monotone" dataKey="Visitas" stroke="#C68A95" strokeWidth={2} fill="url(#dashGrad)"
                  isAnimationActive={false} dot={false} activeDot={{ r: 4, fill: "#C68A95", stroke: cardBg, strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <h2 style={{ margin: "0 0 14px", fontSize: 22, fontWeight: "normal", color: textMain, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
            ¿Qué quieres actualizar hoy?
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14 }}>
            {highlights.map((h) => (
              <button
                key={h.title}
                className="pda-card"
                onClick={() => router.push(h.href)}
                style={{ background: cardBg, border: `1.5px solid ${border}`, boxShadow: dark ? "none" : "0 2px 10px rgba(110,103,101,0.06)" }}
              >
                <div style={{
                  width: 44, height: 44, borderRadius: 11, flexShrink: 0,
                  background: dark ? "rgba(198,138,149,0.16)" : "rgba(198,138,149,0.10)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <i className={`fa-solid ${h.icon}`} style={{ fontSize: 17, color: "#C68A95" }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 15.5, fontWeight: "bold", color: textMain, fontFamily: "'Cormorant Garamond', Georgia, serif" }}>{h.title}</p>
                  <p style={{ margin: "2px 0 0", fontSize: 12.5, color: textMuted }}>
                    {h.stat ? <><strong style={{ color: textMain }}>{h.stat}</strong> · {h.desc}</> : h.desc}
                  </p>
                </div>
                <i className="fa-solid fa-arrow-right" style={{ color: "#C68A95", fontSize: 13, opacity: 0.6, flexShrink: 0 }} />
              </button>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
