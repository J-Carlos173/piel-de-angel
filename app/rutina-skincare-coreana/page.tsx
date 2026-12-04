import Link from "next/link";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsappFloat from "@/components/WhatsappFloat";
import CartDrawer from "@/components/CartDrawer";
import Toast from "@/components/Toast";
import PackCard from "@/components/packs/PackCard";
import CarruselPacks from "@/components/packs/CarruselPacks";
import CargarProductos from "@/components/packs/CargarProductos";
import EstanteRutina, { Botella } from "@/components/rutina/Botellas";
import { PASOS, ORDEN_RUTINA, RUTINAS } from "@/data/rutinas";
import { WHATSAPP_NUMERO } from "@/data/productos";
import { armarPack, type PackArmado } from "@/lib/packs";
import { productosTienda } from "@/lib/productos-tienda";
import { navidadActiva } from "@/lib/navidad";

// Precios y stock de los packs: se recalculan cada 5 minutos.
export const revalidate = 300;

const SITE = "https://www.pieldeangel.cl";
const URL = `${SITE}/rutina-skincare-coreana`;
const TITULO = "Rutina de skincare coreana paso a paso: el orden de cada producto";
const DESCRIPCION =
  "En qué orden se usa cada producto de una rutina coreana, de noche y de día, y packs armados para doble limpieza, piel sensible, piel grasa y manchas. Con envío a todo Chile.";

export const metadata: Metadata = {
  title: { absolute: `${TITULO} · Piel de Ángel` },
  description: DESCRIPCION,
  alternates: { canonical: URL },
  openGraph: {
    type: "website",
    locale: "es_CL",
    url: URL,
    siteName: "Piel de Ángel",
    title: TITULO,
    description: DESCRIPCION,
    images: [{ url: `${SITE}/og-image.jpg`, width: 2250, height: 2250, alt: "Piel de Ángel" }],
  },
};

const PREGUNTAS = [
  {
    p: "¿Tengo que usar los 7 pasos?",
    r: "No. Lo esencial es limpiar, hidratar y proteger del sol: esa es la rutina básica. Los demás pasos se suman según lo que quieras mejorar, como manchas, poros o sensibilidad.",
  },
  {
    p: "¿Cuánto espero entre un paso y otro?",
    r: "Basta con que el producto se absorba, entre 30 segundos y un minuto. El protector solar conviene ponerlo unos minutos antes de salir.",
  },
  {
    p: "¿Puedo mezclar productos de distintas marcas?",
    r: "Sí. Lo que importa es el orden y no juntar muchos activos fuertes la misma noche, por ejemplo un exfoliante con un producto con retinal.",
  },
  {
    p: "Si tengo la piel grasa, ¿igual uso crema?",
    r: "Sí. Cuando la piel se deshidrata produce más grasa. Lo mejor es una crema de textura gel, que hidrata sin dejar brillo.",
  },
  {
    p: "¿Cuándo se notan los resultados?",
    r: "La hidratación se nota en pocos días. Para manchas, poros y marcas de granitos hay que darle entre 4 y 8 semanas de uso constante.",
  },
];

const WA_AYUDA = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(
  "Hola, quiero armar mi rutina de skincare y no sé qué productos me sirven para mi tipo de piel."
)}`;

export default async function RutinaPage() {
  const productos = await productosTienda();
  const packs = RUTINAS.map((r) => armarPack(r, productos)).filter((p): p is PackArmado => p !== null);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: PREGUNTAS.map((q) => ({
          "@type": "Question",
          name: q.p,
          acceptedAnswer: { "@type": "Answer", text: q.r },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: SITE },
          { "@type": "ListItem", position: 2, name: "Rutina de skincare coreana", item: URL },
        ],
      },
    ],
  };

  return (
    <>
      <Navbar />
      <CargarProductos productos={productos} />
      <main className="rut">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        <section className="rut-hero">
          <div className="container rut-hero-grid">
            <div>
              <span className="eyebrow">Asesoría de skincare</span>
              <h1>Rutina coreana: en qué orden se usa cada producto</h1>
              <p className="rut-lead">
                El orden importa: cada paso deja la piel lista para el siguiente. Aquí tienes los 7 pasos explicados y
                rutinas armadas con productos de la tienda, que puedes llevar completas en un clic.
              </p>
              <div className="lp-actions">
                <a href="#packs" className="btn-primary">
                  <i className="fa-solid fa-layer-group" aria-hidden="true" /> Ver las rutinas armadas
                </a>
                <a href={WA_AYUDA} className="btn-secondary" target="_blank" rel="noopener noreferrer">
                  <i className="fa-brands fa-whatsapp" aria-hidden="true" /> Ayúdame a elegir
                </a>
              </div>
            </div>
            <div className="rut-escena">
              <EstanteRutina className="rut-estante" />
              <aside className="rut-regla" aria-label="La regla fácil">
                <div className="rut-gotas" aria-hidden="true">
                  {ORDEN_RUTINA.map((id) => (
                    <i key={id} />
                  ))}
                </div>
                <div className="rut-gotas-ejes" aria-hidden="true">
                  <span>líquido</span>
                  <span>espeso</span>
                </div>
                <p>
                  <strong>La regla fácil:</strong> de lo más líquido a lo más espeso. De noche terminas en la crema; de
                  mañana, en el protector solar.
                </p>
              </aside>
            </div>
          </div>
        </section>

        <section className="rut-orden" aria-labelledby="orden-titulo">
          <div className="container">
            <h2 id="orden-titulo">Los 7 pasos, en orden</h2>
            <p className="rut-orden-sub">
              De noche usas del 1 al 6. De mañana, del 2 al 7: no hace falta el aceite, pero sí el protector.
            </p>
            <ol className="rut-pasos">
              {ORDEN_RUTINA.map((id) => {
                const paso = PASOS[id];
                const noche = id !== "protector";
                const manana = id !== "aceite";
                return (
                  <li key={id}>
                    <span className="rut-num" aria-hidden="true">
                      {paso.numero}
                    </span>
                    <div>
                      <h3>{paso.nombre}</h3>
                      <p>{paso.porque}</p>
                      <p className="rut-momento">
                        {noche && (
                          <span>
                            <i className="fa-solid fa-moon" aria-hidden="true" /> Noche
                          </span>
                        )}
                        {manana && (
                          <span>
                            <i className="fa-solid fa-sun" aria-hidden="true" /> Mañana
                          </span>
                        )}
                        {id === "contorno" && <em>Si tiene retinal, solo de noche</em>}
                      </p>
                    </div>
                    <Botella paso={id} className="rut-paso-bot" />
                  </li>
                );
              })}
            </ol>

            <div className="rut-extras">
              <h3>Extras, cuando quieras</h3>
              <ul>
                <li>
                  <strong>{PASOS.mascarilla.nombre}:</strong> {PASOS.mascarilla.cuando.toLowerCase()}. {PASOS.mascarilla.porque}
                </li>
                <li>
                  <strong>{PASOS.parche.nombre} para granitos:</strong> {PASOS.parche.porque}
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="rut-packs" id="packs" aria-labelledby="packs-titulo">
          <div className="container">
            <h2 id="packs-titulo">Rutinas armadas con productos de la tienda</h2>
            <p className="rut-orden-sub">
              Cada rutina trae los productos en el orden en que se usan. El precio es la suma de sus productos de hoy.
            </p>
            {packs.length > 0 ? (
              <>
                <nav className="rut-indice" aria-label="Rutinas">
                  {packs.map((p) => (
                    <a key={p.slug} href={`#${p.slug}`} className="lp-chip lp-chip-link">
                      {p.nombre}
                    </a>
                  ))}
                </nav>
                <CarruselPacks etiqueta="Rutinas armadas">
                  {packs.map((p) => (
                    <PackCard key={p.slug} pack={p} tipo="rutina" />
                  ))}
                </CarruselPacks>
              </>
            ) : (
              <p className="rut-vacio">
                No pudimos cargar los productos en este momento. Revisa la <Link href="/#productos">tienda</Link> o escríbenos por
                WhatsApp y te armamos la rutina.
              </p>
            )}
          </div>
        </section>

        <section className="rut-final">
          <div className="container rut-final-grid">
            <div className="lp-cta rut-ayuda">
              <h2>¿No sabes cuál es tu tipo de piel?</h2>
              <p>Cuéntanos cómo sientes la piel durante el día y te decimos qué rutina te sirve.</p>
              <a href={WA_AYUDA} className="btn-primary" target="_blank" rel="noopener noreferrer">
                <i className="fa-brands fa-whatsapp" aria-hidden="true" /> Preguntar por WhatsApp
              </a>
            </div>

            <div className="lp-faq">
              <h2>Preguntas frecuentes</h2>
              {PREGUNTAS.map((q) => (
                <details key={q.p}>
                  <summary>{q.p}</summary>
                  <p>{q.r}</p>
                </details>
              ))}
            </div>
          </div>
          <p className="lp-related">
            <Link href="/#productos">Ver toda la tienda</Link>
            {navidadActiva() && (
              <>
                {" "}
                · <Link href="/regalos-navidad">Regalos de Navidad</Link>
              </>
            )}{" "}
            · <Link href="/consejos">Consejos de piel</Link>
          </p>
        </section>
      </main>
      <Footer />
      <WhatsappFloat />
      <CartDrawer />
      <Toast />
    </>
  );
}
