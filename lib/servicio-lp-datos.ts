import { getAllServicios } from "@/lib/services-db";
import { SERVICIOS_LP, type ServicioLP } from "@/data/servicios-lp";
import { PRECIOS_SERVICIOS_VISIBLES, FAQ_CUANTO_WHATSAPP } from "@/lib/reservas";

// Lo que comparten las páginas de servicio (la normal y la de diseño especial de lifting):
// preguntas frecuentes completas, foto del panel, otros servicios publicados y datos para Google.

export const SITE = "https://www.pieldeangel.cl";

/** Las preguntas de Tere más las dos generales (comunas y cómo reservar). */
export function faqCompleta(s: ServicioLP, zonas: string[]) {
  return [
    ...s.faq,
    {
      q: "¿En qué comunas atienden?",
      a: zonas.length > 1
        ? `Atendemos a domicilio en ${zonas.slice(0, -1).join(", ")} y ${zonas[zonas.length - 1]}. Si vives en otra zona, escríbenos y lo revisamos.`
        : `Atendemos a domicilio en ${zonas[0] ?? "Santiago"}. Si vives en otra zona, escríbenos y lo revisamos.`,
    },
    {
      q: "¿Cuánto cuesta y cómo reservo?",
      // Con los precios ocultos no se usa el texto de Tere (queda guardado en el panel, sin tocar).
      a: PRECIOS_SERVICIOS_VISIBLES
        ? s.faqCuanto || "El valor se coordina según tu caso. Puedes reservar tu hora desde la sección Agenda del sitio o escribirnos por WhatsApp."
        : FAQ_CUANTO_WHATSAPP,
    },
  ];
}

/** Foto del servicio (la que Tere sube en el panel) y las otras páginas de servicio publicadas. */
export async function fotoYOtros(s: ServicioLP): Promise<{ foto: string; otros: ServicioLP[] }> {
  try {
    const publicados = (await getAllServicios()).filter((x) => x.status === "published");
    const foto = publicados.find((x) => s.match.test(x.title))?.thumbnail ?? "";
    // Solo se enlazan páginas de servicios que Tere tiene publicados, para no llevar a una página oculta.
    const otros = SERVICIOS_LP.filter((o) => o.slug !== s.slug && publicados.some((p) => o.match.test(p.title)));
    return { foto, otros };
  } catch {
    return { foto: "", otros: [] };
  }
}

/** Datos estructurados para Google: servicio, página con su foto, preguntas y migas. */
export function jsonLdServicio(s: ServicioLP, zonas: string[], faq: { q: string; a: string }[], foto: string) {
  const url = `${SITE}/${s.slug}`;
  // Fotos del servicio para Google (la de portada primero): le sirven para elegir la miniatura.
  const fotosLd = [foto, s.foto2].filter((x): x is string => Boolean(x));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#servicio`,
        name: `${s.nombre} a domicilio`,
        serviceType: s.nombre,
        url,
        description: s.metaDescription,
        provider: { "@id": `${SITE}/#business` },
        areaServed: zonas.map((name) => ({ "@type": "City", name })),
        ...(fotosLd.length > 0 ? { image: fotosLd } : {}),
      },
      ...(fotosLd.length > 0
        ? [{
            "@type": "WebPage",
            "@id": url,
            url,
            name: s.metaTitle,
            primaryImageOfPage: { "@type": "ImageObject", url: fotosLd[0] },
          }]
        : []),
      {
        "@type": "FAQPage",
        mainEntity: faq.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: SITE },
          { "@type": "ListItem", position: 2, name: s.nombre, item: url },
        ],
      },
    ],
  };
}
