import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { isAdminAuthorized } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

/**
 * Corrige el contador propio cuando se colaron visitas de prueba: resta `restar` visitas a una
 * página en un día, sin bajar de 0. No borra filas ni toca otros días o páginas.
 * Cuerpo: { path: "/lifting-de-pestanas", fecha: "2026-12-03", restar: 2 }
 */
export async function POST(req: NextRequest) {
  if (!isAdminAuthorized(req)) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  try {
    const { path, fecha, restar } = await req.json();
    if (typeof path !== "string" || !/^\/[A-Za-z0-9\-_/]{0,150}$/.test(path)) {
      return NextResponse.json({ error: "Página inválida" }, { status: 400 });
    }
    if (typeof fecha !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
      return NextResponse.json({ error: "Fecha inválida (AAAA-MM-DD)" }, { status: 400 });
    }
    if (!Number.isInteger(restar) || restar < 1 || restar > 50) {
      return NextResponse.json({ error: "Cantidad inválida (1 a 50)" }, { status: 400 });
    }

    const sql = getDb();
    const filas = await sql`
      UPDATE page_views
      SET views = GREATEST(views - ${restar}, 0)
      WHERE path = ${path} AND date = ${fecha}::date
      RETURNING views
    `;
    if (filas.length === 0) {
      return NextResponse.json({ error: "No hay visitas de esa página ese día" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, path, fecha, visitas: filas[0].views });
  } catch (err) {
    console.error("[admin/visitas POST]", err);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
