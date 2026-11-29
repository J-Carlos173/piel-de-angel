export const dynamic = "force-dynamic";

import { getConfirmedOrders, getDb } from "@/lib/db";
import { countTareasPendientes } from "@/lib/tareas-db";
import DashboardClient, { type Dia, type Venta } from "./DashboardClient";

const fechaChile = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "America/Santiago" });

export default async function AdminPage() {
  const sql = getDb();
  const hoy = fechaChile(new Date());

  const orders = (await getConfirmedOrders().catch(() => [])) as Record<string, unknown>[];
  const ventas: Venta[] = orders
    .filter((o) => o.confirmed_at)
    .map((o) => ({
      fecha: fechaChile(new Date(o.confirmed_at as string)),
      monto: Number(o.amount) || Number(o.total) || 0,
    }));

  // Visitas y clics en WhatsApp de los últimos 14 días (para comparar esta semana con la anterior).
  const visitas = (await sql`
    SELECT date::text AS fecha, SUM(views)::int AS n
    FROM page_views
    WHERE path NOT LIKE '/admin%'
      AND date >= (NOW() AT TIME ZONE 'America/Santiago')::date - 13
    GROUP BY date
  `.catch(() => [])) as Dia[];

  const clics = (await sql`
    SELECT date::text AS fecha, SUM(clics)::int AS n
    FROM clics_whatsapp
    WHERE date >= (NOW() AT TIME ZONE 'America/Santiago')::date - 13
    GROUP BY date
  `.catch(() => [])) as Dia[];

  let tareasPendientes = 0;
  try {
    tareasPendientes = await countTareasPendientes();
  } catch {}

  let resenasPendientes = 0;
  try {
    const r = await sql`SELECT COUNT(*)::int AS n FROM reviews WHERE estado = 'pending'`;
    resenasPendientes = (r[0] as { n?: number } | undefined)?.n ?? 0;
  } catch {}

  return (
    <DashboardClient
      hoy={hoy}
      ventas={ventas}
      visitas={visitas}
      clics={clics}
      tareasPendientes={tareasPendientes}
      resenasPendientes={resenasPendientes}
    />
  );
}
