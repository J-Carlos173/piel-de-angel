import Link from "next/link";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsappFloat from "@/components/WhatsappFloat";
import CartDrawer from "@/components/CartDrawer";
import Toast from "@/components/Toast";
import RevealObserver from "@/components/RevealObserver";
import ProductCard from "@/components/ProductCard";
import PackCard from "@/components/packs/PackCard";
import CarruselPacks from "@/components/packs/CarruselPacks";
import CargarProductos from "@/components/packs/CargarProductos";
import Nieve from "@/components/navidad/Nieve";
import ArbolNavidad from "@/components/navidad/ArbolNavidad";
import { REGALOS, AMIGO_SECRETO_MAX } from "@/data/rutinas";
import { formatPrecio, precioFinal, WHATSAPP_NUMERO } from "@/data/productos";
import { armarPack, type PackArmado } from "@/lib/packs";
import { productosTienda } from "@/lib/productos-tienda";
import { navidadActiva, ultimoSabadoAntesDeNavidad } from "@/lib/navidad";
import { COSTO_ENVIO, GRATIS_SANTIAGO } from "@/lib/pricing";

export const revalidate = 300;

const SITE = "https://www.pieldeangel.cl";
const URL = `${SITE}/regalos-navidad`;
const TITULO = "Regalos de skincare coreano para Navidad";
const DESCRIPCION =
  "Ideas de regalo de skincare coreano para Navidad: packs armados, regalos para el amigo secreto hasta $15.000 y ayuda por WhatsApp para elegir. Envío a todo Chile.";

// Pasada la Navidad la página queda en noindex y sale del sitemap (lib/navidad.ts).
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: { absolute: `${TITULO} · Piel de Ángel` },
    description: DESCRIPCION,
    alternates: { canonical: URL },
    robots: navidadActiva() ? { index: true, follow: true } : { index: false, follow: true },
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
}

const WA_REGALO = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(
  "Hola, quiero hacer un regalo de Navidad y necesito ayuda para elegir."
)}`;

const IDEAS = [
  {
    icono: "fa-spa",
    titulo: "Mascarillas",
    texto: "Le sirven a cualquier piel y se sienten como una tarde de spa.",
  },
  {
    icono: "fa-eye",
    titulo: "Parches para los ojos",
    texto: "Hidratan y desinflaman. Ideales para quien duerme poco.",
  },
  {
    icono: "fa-leaf",
    titulo: "Centella asiática",
    texto: "Calma y fortalece la piel. Va bien incluso con la piel sensible.",
  },
  {
    icono: "fa-sun",
    titulo: "Protector solar",
    texto: "En diciembre todos lo necesitan, todos los días.",
  },
];

export default async function RegalosNavidadPage() {
  const vigente = navidadActiva();
  const productos = vigente ? await productosTienda() : [];
  const packs = REGALOS.map((r) => armarPack(r, productos)).filter((p): p is PackArmado => p !== null);
  const amigoSecreto = productos
    .filter((p) => p.stock > 0 && precioFinal(p) <= AMIGO_SECRETO_MAX)
    .sort((a, b) => precioFinal(a) - precioFinal(b));
  const sabado = ultimoSabadoAntesDeNavidad().toLocaleDateString("es-CL", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });

  if (!vigente) {
    return (
      <>
        <Navbar />
        <main className="nvd-fin">
          <div className="container">
            <h1>La campaña de Navidad terminó</h1>
            <p>
              Gracias por regalar skincare coreano. Puedes ver todos los productos en la <Link href="/#productos">tienda</Link> o
              armar tu rutina en la <Link href="/rutina-skincare-coreana">guía paso a paso</Link>.
            </p>
          </div>
        </main>
        <Footer />
        <WhatsappFloat />
        <CartDrawer />
        <Toast />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <CargarProductos productos={productos} />
      <main className="nvd">
        <section className="nvd-hero">
          <Nieve />
          <div className="container nvd-hero-grid">
            <div>
              <span className="eyebrow">Navidad en Piel de Ángel</span>
              <h1>Regala skincare coreano esta Navidad</h1>
              <p className="nvd-lead">
                Packs listos para regalar, ideas para el amigo secreto hasta {formatPrecio(AMIGO_SECRETO_MAX)} y ayuda
                por WhatsApp si no sabes qué le va a su piel.
              </p>
              <div className="lp-actions">
                <a href="#regalos" className="btn-primary">
                  <i className="fa-solid fa-gift" aria-hidden="true" /> Ver los regalos
                </a>
                <a href={WA_REGALO} className="btn-secondary nvd-btn-claro" target="_blank" rel="noopener noreferrer">
                  <i className="fa-brands fa-whatsapp" aria-hidden="true" /> Ayúdame a elegir
                </a>
              </div>
            </div>

            <div className="nvd-escena">
              <ArbolNavidad className="nvd-arbol" />
              <div className="nvd-tarjeta" role="note" aria-label="Despacho para Navidad">
                <span className="nvd-tarjeta-hoyo" aria-hidden="true" />
                <p className="nvd-tarjeta-para">Para que llegue antes del 25</p>
                <p>
                  <strong>Santiago:</strong> despachamos los sábados. El último antes de Navidad es el{" "}
                  <strong>{sabado}</strong>.
                </p>
                <p>
                  <strong>Regiones:</strong> Blue Express o Starken tardan de 2 a 5 días hábiles. Compra con tiempo.
                </p>
                <a href="#envios">Ver costos de envío</a>
              </div>
            </div>
          </div>
        </section>

        <section className="nvd-regalos" id="regalos" aria-labelledby="regalos-titulo">
          <div className="container">
            <h2 id="regalos-titulo">Packs para regalar</h2>
            <p className="rut-orden-sub">
              Cada pack trae productos que se complementan. El precio es la suma de sus productos de hoy.
            </p>
            {packs.length > 0 ? (
              <CarruselPacks etiqueta="Packs para regalar">
                {packs.map((p) => (
                  <PackCard key={p.slug} pack={p} tipo="regalo" />
                ))}
              </CarruselPacks>
            ) : (
              <p className="rut-vacio">
                No pudimos cargar los productos en este momento. Escríbenos por <a href={WA_REGALO}>WhatsApp</a> y te
                ayudamos a armar el regalo.
              </p>
            )}
          </div>
        </section>

        {amigoSecreto.length > 0 && (
          <section className="nvd-amigo" id="amigo-secreto" aria-labelledby="amigo-titulo">
            <div className="container">
              <h2 id="amigo-titulo">Para el amigo secreto, hasta {formatPrecio(AMIGO_SECRETO_MAX)}</h2>
              <p className="rut-orden-sub">Ordenados del más barato al más caro. Todos con stock hoy.</p>
              <RevealObserver>
                <div className="productos-grid compact">
                  {amigoSecreto.map((p) => (
                    <ProductCard key={p.id} p={p} />
                  ))}
                </div>
              </RevealObserver>
            </div>
          </section>
        )}

        <section className="nvd-ideas" aria-labelledby="ideas-titulo">
          <div className="container">
            <h2 id="ideas-titulo">¿No sabes qué tipo de piel tiene?</h2>
            <p className="rut-orden-sub">Estos regalos le sirven a cualquier piel:</p>
            <ul className="nvd-ideas-lista">
              {IDEAS.map((i) => (
                <li key={i.titulo}>
                  <i className={`fa-solid ${i.icono}`} aria-hidden="true" />
                  <h3>{i.titulo}</h3>
                  <p>{i.texto}</p>
                </li>
              ))}
            </ul>
            <p className="nvd-ideas-wa">
              ¿Aún con dudas? <a href={WA_REGALO} target="_blank" rel="noopener noreferrer">Cuéntanos para quién es</a> y
              te recomendamos algo.
            </p>
          </div>
        </section>

        <section className="nvd-envios" id="envios" aria-labelledby="envios-titulo">
          <div className="container nvd-envios-grid">
            <h2 id="envios-titulo">Envíos para Navidad</h2>
            <div>
              <h3>Santiago</h3>
              <p>
                Despacho los sábados dentro de Américo Vespucio, por {formatPrecio(COSTO_ENVIO)}. Gratis en compras
                desde {formatPrecio(GRATIS_SANTIAGO)}. El último sábado antes de Navidad es el {sabado}.
              </p>
            </div>
            <div>
              <h3>Regiones</h3>
              <p>
                De Copiapó a Puerto Montt, por Blue Express o Starken. El envío se paga al recibirlo y tarda de 2 a 5
                días hábiles.
              </p>
            </div>
            <p className="nvd-envios-wa">
              Si lo necesitas para un día justo, <a href={WA_REGALO} target="_blank" rel="noopener noreferrer">escríbenos</a>{" "}
              antes de comprar y te confirmamos la fecha.
            </p>
          </div>
        </section>

        <p className="lp-related nvd-relacionados">
          ¿Es para ti? Mira <Link href="/rutina-skincare-coreana">en qué orden se usa cada producto</Link> · <Link href="/#productos">toda la tienda</Link>
        </p>
      </main>
      <Footer />
      <WhatsappFloat />
      <CartDrawer />
      <Toast />
    </>
  );
}
