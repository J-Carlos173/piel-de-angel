export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Servicios from "@/components/Servicios";
import Productos from "@/components/Productos";
import Consejos from "@/components/Consejos";
import Promociones from "@/components/Promociones";
import Instagram from "@/components/Instagram";
import Agenda from "@/components/Agenda";
import Testimonios from "@/components/Testimonios";
import FaqGeneral from "@/components/FaqGeneral";
import Footer from "@/components/Footer";
import WhatsappFloat from "@/components/WhatsappFloat";
import CartDrawer from "@/components/CartDrawer";
import Toast from "@/components/Toast";
import RevealObserver from "@/components/RevealObserver";
import { ciberdayActivo } from "@/lib/ciberday";
import { AGENDA_WEB_VISIBLE } from "@/lib/reservas";
import { getPublishedServicios } from "@/lib/services-db";
import { getPublishedProducts } from "@/lib/products-db";
import { getZonasDomicilio } from "@/lib/servicios-lp-content";
import { mapProduct } from "@/lib/medusa";
import type { ServicioTarjeta } from "@/components/Servicios";
import type { Producto } from "@/data/productos";

// Servicios, comunas y productos reales leídos en el servidor: así el HTML que recibe Google (y lo
// que se ve al cargar) ya trae la información de Tere y no tarjetas de ejemplo. Cada lectura falla
// por separado; si alguna falla, el componente la pide desde el navegador como antes.
async function datosIniciales() {
  const [servicios, zonas, productos] = await Promise.all([
    getPublishedServicios()
      .then((rows): ServicioTarjeta[] =>
        rows.map((s) => ({
          id: String(s.id),
          title: s.title ?? "",
          description: s.description ?? "",
          thumbnail: s.thumbnail ?? "",
          precio: Number(s.precio ?? 0),
          duracion: Number(s.duracion ?? 0),
          categoria: s.categoria ?? "",
        })),
      )
      .catch((): ServicioTarjeta[] => []),
    getZonasDomicilio().catch((): string[] => []),
    getPublishedProducts()
      .then((rows): Producto[] => rows.map(mapProduct))
      .catch((): Producto[] => []),
  ]);
  return { servicios, zonas, productos };
}

// Mientras dure la campaña, el título y la descripción de la home mencionan Ciberday para aparecer en esas búsquedas.
export async function generateMetadata(): Promise<Metadata> {
  if (!ciberdayActivo()) return {};
  return {
    title: { absolute: "Ciberday · Protector solar −30% y ojos y pestañas −20% · Piel de Ángel" },
    description:
      "Ciberday en Piel de Ángel: protectores solares con 30% de descuento y sérums para ojos y pestañas con 20% de descuento. Skincare coreano y premium con envío a todo Chile. Oferta hasta el 11 de octubre.",
    openGraph: {
      title: "Ciberday · Piel de Ángel",
      description: "Protector solar −30% y ojos y pestañas −20%. Oferta hasta el 11 de octubre.",
    },
  };
}

export default async function Home() {
  const { servicios, zonas, productos } = await datosIniciales();
  return (
    <>
      <Navbar />
      <Hero />
      <RevealObserver>
        <Productos inicial={productos} />
        <Servicios inicial={servicios} zonasIniciales={zonas} />
        <Promociones />
        {AGENDA_WEB_VISIBLE && <Agenda />}
        <About />
        <Testimonios />
        <Instagram />
        <Consejos />
        <FaqGeneral />
      </RevealObserver>
      <Footer />
      <WhatsappFloat />
      <CartDrawer />
      <Toast />
    </>
  );
}
