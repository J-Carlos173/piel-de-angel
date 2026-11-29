export const dynamic = "force-dynamic";

import { getDb } from "@/lib/db";
import AnalyticsClient, { type FilaVisita, type FilaClic } from "./AnalyticsClient";
import { getPublishedProducts } from "@/lib/products-db";
import { slugProducto } from "@/lib/slug";

// Entrega las filas por día (son pocas) y el panel agrupa y filtra por periodo en el navegador.
export default async function AnalyticsPage() {
  const sql = getDb();

  // Aseguramos que la tabla existe
  await sql`
    CREATE TABLE IF NOT EXISTS page_views (
      id    SERIAL PRIMARY KEY,
      path  TEXT NOT NULL,
      date  DATE NOT NULL DEFAULT CURRENT_DATE,
      views INT  NOT NULL DEFAULT 0,
      UNIQUE (path, date)
    )
  `.catch(() => {});

  const hoyRows = await sql`SELECT (NOW() AT TIME ZONE 'America/Santiago')::date::text AS hoy`.catch(() => []);
  const hoy = (hoyRows[0] as { hoy?: string } | undefined)?.hoy ?? new Date().toISOString().slice(0, 10);

  const visitas = await sql`
    SELECT path, date::text AS date, views::int AS n
    FROM page_views
    WHERE path NOT LIKE '/admin%'
  `.catch(() => []);

  // La tabla la crea /api/track/clic al primer clic; si aún no existe, queda vacía.
  const clics = await sql`
    SELECT path, origen, date::text AS date, clics::int AS n
    FROM clics_whatsapp
  `.catch(() => []);

  // Nombre real de cada producto para el detalle (la ruta no lleva tildes ni eñes).
  const productos: Record<string, string> = {};
  try {
    for (const p of await getPublishedProducts()) productos[`/producto/${slugProducto(p.title, p.id)}`] = p.title.trim();
  } catch {}

  return <AnalyticsClient hoy={hoy} visitas={visitas as FilaVisita[]} clics={clics as FilaClic[]} productos={productos} />;
}
