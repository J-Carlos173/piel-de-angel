import { MetadataRoute } from "next";
import { SERVICIOS_LP } from "@/data/servicios-lp";
import { getPublishedProducts } from "@/lib/products-db";
import { getPublishedServicios } from "@/lib/services-db";
import { slugProducto } from "@/lib/slug";
import { ciberdayActivo } from "@/lib/ciberday";
import { navidadActiva } from "@/lib/navidad";

const BASE = "https://www.pieldeangel.cl";

// Los productos y las páginas de servicios se leen de la base: al publicar, ocultar o
// borrar uno, el mapa se actualiza solo.
export const revalidate = 600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let productos: MetadataRoute.Sitemap = [];
  try {
    productos = (await getPublishedProducts()).map((p) => ({
      url: `${BASE}/producto/${slugProducto(p.title, p.id)}`,
      lastModified: p.updated_at ? new Date(p.updated_at) : new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));
  } catch {}

  let serviciosPublicados = SERVICIOS_LP;
  try {
    const publicados = await getPublishedServicios();
    serviciosPublicados = SERVICIOS_LP.filter((s) => publicados.some((p) => s.match.test(p.title)));
  } catch {}

  return [
    { url: BASE,                    lastModified: new Date(), changeFrequency: "weekly",  priority: 1    },
    ...serviciosPublicados.map((s) => ({
      url: `${BASE}/${s.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.85,
    })),
    // Solo durante la campaña: fuera de ella la página está en noindex.
    ...(ciberdayActivo()
      ? [{ url: `${BASE}/ciberday`, lastModified: new Date(), changeFrequency: "daily" as const, priority: 0.9 }]
      : []),
    ...(navidadActiva()
      ? [{ url: `${BASE}/regalos-navidad`, lastModified: new Date(), changeFrequency: "daily" as const, priority: 0.9 }]
      : []),
    { url: `${BASE}/rutina-skincare-coreana`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.85 },
    { url: `${BASE}/consejos`,      lastModified: new Date(), changeFrequency: "monthly", priority: 0.7  },
    { url: `${BASE}/terminos`,      lastModified: new Date(), changeFrequency: "yearly",  priority: 0.3  },
    { url: `${BASE}/privacidad`,    lastModified: new Date(), changeFrequency: "yearly",  priority: 0.3  },
    ...productos,
  ];
}
