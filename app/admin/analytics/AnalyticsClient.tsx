"use client";

import { useMemo, useState } from "react";
import { useThemeStore } from "@/store/themeStore";
import AdminHeader from "../AdminHeader";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";

export type FilaVisita = { path: string; date: string; n: number };
export type FilaClic = { path: string; origen: string; date: string; n: number };

// ── Grupos de páginas ────────────────────────────────────────────────────────
// Máximo 5 trozos por torta para que se lean de un vistazo. Cada grupo tiene SIEMPRE el mismo
// color en las dos tortas (el color sigue al grupo, no a su tamaño). Paleta validada con el
// validador de la skill dataviz (daltonismo y visión normal), en claro y en oscuro.
type Grupo = "inicio" | "lifting" | "limpieza" | "tienda" | "otras";

const GRUPOS: { id: Grupo; nombre: string; claro: string; oscuro: string }[] = [
  { id: "inicio",   nombre: "Inicio",   claro: "#ee7fac", oscuro: "#e24d8b" },
  { id: "lifting",  nombre: "Lifting de pestañas", claro: "#257de0", oscuro: "#338ced" },
  { id: "limpieza", nombre: "Limpieza facial",     claro: "#f47230", oscuro: "#e76624" },
  { id: "tienda",   nombre: "Tienda", claro: "#00b894", oscuro: "#00a888" },
  { id: "otras",    nombre: "Otras",       claro: "#6a4ce2", oscuro: "#9887ef" },
];

function grupoDe(path: string): Grupo {
  if (path === "/" || path.startsWith("/#")) return "inicio";
  if (path.startsWith("/lifting-de-pestanas")) return "lifting";
  if (path.startsWith("/limpieza-facial")) return "limpieza";
  if (path.startsWith("/producto/") || path.startsWith("/ciberday")) return "tienda";
  return "otras";
}

const NOMBRES_FIJOS: Record<string, string> = {
  "/": "Inicio",
  "/consejos": "Consejos de piel",
  "/terminos": "Términos y condiciones",
  "/privacidad": "Política de privacidad",
  "/ciberday": "Ciberday",
  "/links": "Enlaces (Instagram)",
  "/lifting-de-pestanas": "Lifting de pestañas",
  "/limpieza-facial-profunda": "Limpieza facial",
};

// "/producto/skin1004-serum-centella-100-ml-d7a97cfe" → "Skin1004 serum centella 100 ml"
function nombrePagina(path: string, productos: Record<string, string> = {}): string {
  if (NOMBRES_FIJOS[path]) return NOMBRES_FIJOS[path];
  if (productos[path]) return productos[path];
  if (path.startsWith("/#")) return "Inicio";
  if (path.startsWith("/producto/")) {
    const s = path.slice("/producto/".length).replace(/-[0-9a-f]{8}$/i, "").replace(/-/g, " ");
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  return path;
}

const BOTONES: Record<string, string> = {
  flotante: "botón verde flotante",
  burbuja: "mensaje junto al botón verde",
  pie: "pie de página",
  contenido: "botón dentro de la página",
};

// ── Fechas (texto AAAA-MM-DD, sin zonas horarias) ───────────────────────────
function sumarDias(fecha: string, dias: number) {
  const d = new Date(fecha + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}
function fmtCorta(fecha: string) {
  return new Date(fecha + "T12:00:00").toLocaleDateString("es-CL", { day: "numeric", month: "short" });
}
function fmtLarga(fecha: string) {
  return new Date(fecha + "T12:00:00").toLocaleDateString("es-CL", { day: "numeric", month: "long" });
}

type Periodo = "7" | "30" | "todo";
const PERIODOS: { id: Periodo; nombre: string }[] = [
  { id: "7", nombre: "Últimos 7 días" },
  { id: "30", nombre: "Últimos 30 días" },
  { id: "todo", nombre: "Desde el inicio" },
];

// ── Tema (claro/oscuro) que reciben las piezas ──────────────────────────────
type Tema = { dark: boolean; cardBg: string; border: string; textMain: string; textMuted: string; gridColor: string; rosa: string };

const MONO: React.CSSProperties = { fontFamily: "Montserrat, sans-serif", fontVariantNumeric: "tabular-nums" };

function estiloCard(t: Tema): React.CSSProperties {
  return { background: t.cardBg, borderRadius: 20, padding: "26px 22px", border: `1.5px solid ${t.border}`, boxShadow: "0 4px 20px rgba(0,0,0,0.06)" };
}

function colorDe(g: Grupo, dark: boolean) {
  const x = GRUPOS.find((y) => y.id === g)!;
  return dark ? x.oscuro : x.claro;
}

function Cifra({ t, titulo, valor, nota, icono }: { t: Tema; titulo: string; valor: string; nota: string; icono: string }) {
  return (
    <div style={{ ...estiloCard(t), padding: "22px 20px", textAlign: "center" }}>
      <i className={icono} style={{ color: t.rosa, fontSize: 20, marginBottom: 8, display: "block" }} />
      <p style={{ margin: "0 0 6px", fontSize: 12, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.12em", ...MONO }}>{titulo}</p>
      <p style={{ margin: 0, fontSize: 34, fontWeight: 700, color: t.textMain, ...MONO }}>{valor}</p>
      <p style={{ margin: "6px 0 0", fontSize: 12.5, color: t.textMuted, lineHeight: 1.45 }}>{nota}</p>
    </div>
  );
}

type FilaTorta = { id: Grupo; nombre: string; valor: number };

function TooltipTorta({ t, active, payload, total, unidad }: { t: Tema; active?: boolean; payload?: { payload: FilaTorta }[]; total: number; unidad: string }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div style={{ background: t.cardBg, border: `1px solid ${t.border}`, borderRadius: 10, padding: "8px 12px", boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }}>
      <p style={{ margin: 0, fontSize: 13, color: t.textMain }}>{p.nombre}</p>
      <p style={{ margin: "2px 0 0", fontSize: 14, fontWeight: 700, color: t.textMain, ...MONO }}>
        {p.valor} {unidad} · {Math.round((p.valor / total) * 100)}%
      </p>
    </div>
  );
}

function Torta({ t, titulo, explicacion, filas, unidad, vacio }: {
  t: Tema; titulo: string; explicacion: string; filas: FilaTorta[]; unidad: string; vacio: string;
}) {
  const total = filas.reduce((s, f) => s + f.valor, 0);
  const conDatos = filas.filter((f) => f.valor > 0);
  return (
    <div style={estiloCard(t)}>
      <h3 style={{ margin: "0 0 4px", fontSize: 17, fontWeight: "normal", color: t.textMain }}>{titulo}</h3>
      <p style={{ margin: "0 0 18px", fontSize: 13, color: t.textMuted, lineHeight: 1.5 }}>{explicacion}</p>
      {total === 0 ? (
        <p style={{ margin: "30px 0", textAlign: "center", fontSize: 14, color: t.textMuted }}>{vacio}</p>
      ) : (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 20 }}>
          <div style={{ position: "relative", width: 190, height: 190, flex: "0 0 auto", margin: "0 auto" }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={conDatos}
                  dataKey="valor"
                  nameKey="nombre"
                  innerRadius={58}
                  outerRadius={90}
                  startAngle={90}
                  endAngle={-270}
                  stroke={t.cardBg}
                  strokeWidth={2}
                  isAnimationActive={false}
                >
                  {conDatos.map((f) => <Cell key={f.id} fill={colorDe(f.id, t.dark)} />)}
                </Pie>
                <Tooltip content={<TooltipTorta t={t} total={total} unidad={unidad} />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
              <span style={{ fontSize: 26, fontWeight: 700, color: t.textMain, ...MONO }}>{total}</span>
              <span style={{ fontSize: 11, color: t.textMuted, ...MONO }}>{unidad}</span>
            </div>
          </div>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, flex: "1 1 200px", display: "flex", flexDirection: "column", gap: 10 }}>
            {filas.map((f) => (
              <li key={f.id} style={{ display: "flex", alignItems: "center", gap: 10, opacity: f.valor > 0 ? 1 : 0.45 }}>
                <span aria-hidden="true" style={{ width: 12, height: 12, borderRadius: 3, background: colorDe(f.id, t.dark), flex: "0 0 auto" }} />
                <span style={{ flex: 1, fontSize: 14, color: t.textMain }}>{f.nombre}</span>
                <span style={{ fontSize: 14, fontWeight: 700, color: t.textMain, ...MONO }}>{f.valor}</span>
                <span style={{ width: 44, textAlign: "right", fontSize: 13, color: t.textMuted, ...MONO }}>
                  {Math.round((f.valor / total) * 100)}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function TooltipDia({ t, active, payload, label }: { t: Tema; active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: t.cardBg, border: `1px solid ${t.border}`, borderRadius: 10, padding: "8px 14px", boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }}>
      <p style={{ margin: "0 0 2px", fontSize: 12, color: t.textMuted, ...MONO }}>{label}</p>
      <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: t.textMain, ...MONO }}>{payload[0].value} visitas</p>
    </div>
  );
}

const SIN_NOMBRES: Record<string, string> = {};

export default function AnalyticsClient({ hoy, visitas, clics, productos = SIN_NOMBRES }: {
  hoy: string; visitas: FilaVisita[]; clics: FilaClic[];
  /** Ruta de cada producto → su nombre real (con tildes), para el detalle. */
  productos?: Record<string, string>;
}) {
  const { dark } = useThemeStore();
  const [periodo, setPeriodo] = useState<Periodo>("30");

  const t: Tema = {
    dark,
    cardBg: dark ? "#2a1c22" : "#ffffff",
    border: dark ? "#3a2830" : "#ecddd9",
    textMain: dark ? "#f0dde6" : "#2e1e24",
    textMuted: dark ? "#b39aa4" : "#7d6669",
    gridColor: dark ? "#3a2830" : "#f0e0dc",
    rosa: "#C68A95",
  };
  const { cardBg, border, textMain, textMuted, gridColor, rosa } = t;
  const card = estiloCard(t);

  const primeraVisita = useMemo(() => visitas.reduce((m, v) => (v.date < m ? v.date : m), hoy), [visitas, hoy]);
  const primerClic = useMemo(() => (clics.length ? clics.reduce((m, c) => (c.date < m ? c.date : m), hoy) : null), [clics, hoy]);
  const desde = periodo === "todo" ? primeraVisita : sumarDias(hoy, -(Number(periodo) - 1));

  const datos = useMemo(() => {
    const v = visitas.filter((x) => x.date >= desde && x.date <= hoy);
    const c = clics.filter((x) => x.date >= desde && x.date <= hoy);
    const totalVisitas = v.reduce((s, x) => s + x.n, 0);
    const totalClics = c.reduce((s, x) => s + x.n, 0);
    const visitasHoy = visitas.filter((x) => x.date === hoy).reduce((s, x) => s + x.n, 0);

    const porGrupo = (filas: { path: string; n: number }[]) =>
      GRUPOS.map((g) => ({ id: g.id, nombre: g.nombre, valor: filas.filter((f) => grupoDe(f.path) === g.id).reduce((s, f) => s + f.n, 0) }));

    const porDia: Record<string, number> = {};
    for (const x of v) porDia[x.date] = (porDia[x.date] ?? 0) + x.n;
    const serie: { fecha: string; nombre: string; Visitas: number }[] = [];
    for (let d = desde; d <= hoy; d = sumarDias(d, 1)) serie.push({ fecha: d, nombre: fmtCorta(d), Visitas: porDia[d] ?? 0 });

    const porPagina: Record<string, number> = {};
    for (const x of v) {
      const nombre = nombrePagina(x.path, productos);
      porPagina[nombre] = (porPagina[nombre] ?? 0) + x.n;
    }
    const ranking = Object.entries(porPagina).sort((a, b) => b[1] - a[1]).slice(0, 10);

    const clicsDetalle: Record<string, number> = {};
    for (const x of c) {
      const k = `${nombrePagina(x.path, productos)} · ${BOTONES[x.origen] ?? x.origen}`;
      clicsDetalle[k] = (clicsDetalle[k] ?? 0) + x.n;
    }

    return {
      totalVisitas, totalClics, visitasHoy,
      tortaVisitas: porGrupo(v),
      tortaClics: porGrupo(c),
      serie, ranking,
      clicsDetalle: Object.entries(clicsDetalle).sort((a, b) => b[1] - a[1]),
    };
  }, [visitas, clics, desde, hoy, productos]);

  const deCada100 = datos.totalVisitas > 0 ? Math.round((datos.totalClics / datos.totalVisitas) * 1000) / 10 : 0;

  const nombrePeriodo = PERIODOS.find((p) => p.id === periodo)!.nombre.toLowerCase();

  return (
    <div style={{ minHeight: "100vh", background: "transparent", fontFamily: "Georgia, serif" }}>
      <AdminHeader
        eyebrow="Analytics · Piel de Ángel"
        title="Visitas y WhatsApp"
        subtitle="Cuántas personas entran a la web y cuántas apretan WhatsApp"
        backHref="/admin"
      />

      <div style={{ maxWidth: 980, margin: "0 auto", padding: "24px 16px 56px" }}>
        {/* Periodo */}
        <div role="group" aria-label="Periodo" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 22 }}>
          {PERIODOS.map((p) => {
            const activo = p.id === periodo;
            return (
              <button
                key={p.id}
                onClick={() => setPeriodo(p.id)}
                aria-pressed={activo}
                style={{
                  padding: "9px 18px", borderRadius: 100, cursor: "pointer", fontSize: 13, ...MONO,
                  border: `1.5px solid ${activo ? rosa : border}`,
                  background: activo ? rosa : cardBg,
                  color: activo ? "#fff" : textMain,
                }}
              >
                {p.nombre}
              </button>
            );
          })}
        </div>

        {/* Cifras principales */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, marginBottom: 20 }}>
          <Cifra
            t={t}
            titulo="Visitas"
            valor={String(datos.totalVisitas)}
            nota={`${periodo === "todo" ? `Desde el ${fmtLarga(primeraVisita)}` : `En los ${nombrePeriodo}`}. Hoy van ${datos.visitasHoy}.`}
            icono="fa-solid fa-eye"
          />
          <Cifra
            t={t}
            titulo="Clics en WhatsApp"
            valor={String(datos.totalClics)}
            nota="Personas que apretaron un botón de WhatsApp (no asegura que hayan enviado el mensaje)."
            icono="fa-brands fa-whatsapp"
          />
          <Cifra
            t={t}
            titulo="Escriben por WhatsApp"
            valor={datos.totalVisitas > 0 ? `${String(deCada100).replace(".", ",")} de 100` : "—"}
            nota="De cada 100 visitas, cuántas apretan WhatsApp. Mientras más alto, mejor."
            icono="fa-solid fa-heart"
          />
        </div>
        {primerClic && desde < primerClic && (
          <p style={{ margin: "-6px 0 20px", fontSize: 12.5, color: textMuted }}>
            Los clics en WhatsApp se cuentan desde el {fmtLarga(primerClic)}; antes de esa fecha solo hay visitas.
          </p>
        )}

        {/* Tortas */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))", gap: 16, marginBottom: 20 }}>
          <Torta
            t={t}
            titulo="¿Qué miran las visitas?"
            explicacion="En qué parte de la web estuvieron las personas que entraron."
            filas={datos.tortaVisitas}
            unidad="visitas"
            vacio="No hay visitas en este periodo."
          />
          <Torta
            t={t}
            titulo="¿Desde dónde escriben por WhatsApp?"
            explicacion="En qué página estaba la persona cuando apretó WhatsApp."
            filas={datos.tortaClics}
            unidad="clics"
            vacio="Nadie apretó WhatsApp en este periodo."
          />
        </div>

        {/* Visitas por día */}
        {datos.totalVisitas > 0 && (
          <div style={{ ...card, marginBottom: 20 }}>
            <h3 style={{ margin: "0 0 4px", fontSize: 17, fontWeight: "normal", color: textMain }}>Visitas por día</h3>
            <p style={{ margin: "0 0 20px", fontSize: 13, color: textMuted }}>Pasa el dedo o el mouse sobre el gráfico para ver cada día.</p>
            <ResponsiveContainer width="100%" height={230}>
              <AreaChart data={datos.serie} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="rosaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={rosa} stopOpacity={0.28} />
                    <stop offset="95%" stopColor={rosa} stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke={gridColor} />
                <XAxis dataKey="nombre" tick={{ fill: textMuted, fontSize: 11, fontFamily: "Montserrat, sans-serif" }} axisLine={false} tickLine={false} minTickGap={18} />
                <YAxis allowDecimals={false} tick={{ fill: textMuted, fontSize: 11, fontFamily: "Montserrat, sans-serif" }} axisLine={false} tickLine={false} />
                <Tooltip content={<TooltipDia t={t} />} cursor={{ stroke: rosa, strokeWidth: 1, strokeDasharray: "4 4" }} />
                <Area type="monotone" dataKey="Visitas" stroke={rosa} strokeWidth={2} fill="url(#rosaGrad)" isAnimationActive={false} dot={false} activeDot={{ r: 5, fill: rosa, stroke: cardBg, strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Detalle */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))", gap: 16 }}>
          <div style={card}>
            <h3 style={{ margin: "0 0 4px", fontSize: 17, fontWeight: "normal", color: textMain }}>Páginas más visitadas</h3>
            <p style={{ margin: "0 0 16px", fontSize: 13, color: textMuted }}>Las 10 con más visitas en el periodo.</p>
            {datos.ranking.length === 0 ? (
              <p style={{ margin: 0, fontSize: 14, color: textMuted }}>Sin visitas en este periodo.</p>
            ) : (
              <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 10 }}>
                {datos.ranking.map(([nombre, n], i) => (
                  <li key={nombre} style={{ display: "flex", gap: 10, alignItems: "baseline" }}>
                    <span style={{ width: 20, fontSize: 12, color: textMuted, ...MONO }}>{i + 1}.</span>
                    <span style={{ flex: 1, fontSize: 14, color: textMain }}>{nombre}</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: textMain, ...MONO }}>{n}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
          <div style={card}>
            <h3 style={{ margin: "0 0 4px", fontSize: 17, fontWeight: "normal", color: textMain }}>Detalle de los clics en WhatsApp</h3>
            <p style={{ margin: "0 0 16px", fontSize: 13, color: textMuted }}>Página y botón que apretaron.</p>
            {datos.clicsDetalle.length === 0 ? (
              <p style={{ margin: 0, fontSize: 14, color: textMuted }}>Nadie apretó WhatsApp en este periodo.</p>
            ) : (
              <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 10 }}>
                {datos.clicsDetalle.map(([k, n]) => (
                  <li key={k} style={{ display: "flex", gap: 10, alignItems: "baseline" }}>
                    <span style={{ flex: 1, fontSize: 14, color: textMain }}>{k}</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: textMain, ...MONO }}>{n}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
