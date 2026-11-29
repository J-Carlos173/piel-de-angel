import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Términos y Condiciones | Piel de Ángel",
  description: "Términos y condiciones de compra de Piel de Ángel — Sociedad de Inversiones Ángeles SPA.",
  // Sin esto hereda la canónica de la portada (app/layout.tsx) y Google la trata como copia del inicio.
  alternates: { canonical: "https://www.pieldeangel.cl/terminos" },
};

export default function TerminosPage() {
  return (
    <main style={{ background: "var(--crema)", minHeight: "100vh", paddingTop: 80 }}>
      <div style={{ maxWidth: 780, margin: "0 auto", padding: "48px 24px 80px" }}>

        {/* Encabezado */}
        <div style={{ marginBottom: 40 }}>
          <Link href="/" style={{ color: "var(--rosa-deep)", fontSize: 13, fontFamily: "Montserrat, sans-serif", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 24 }}>
            <i className="fa-solid fa-arrow-left" /> Volver a la tienda
          </Link>
          <h1 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 36, fontWeight: "normal", color: "var(--negro-soft)", margin: "0 0 8px" }}>
            Términos y Condiciones
          </h1>
          <p style={{ fontFamily: "Montserrat, sans-serif", fontSize: 12, color: "var(--gris-calido)", letterSpacing: "0.08em" }}>
            Última actualización: Septiembre 2026
          </p>
        </div>

        <div style={{ fontFamily: "Georgia, serif", color: "var(--texto)", lineHeight: 1.8, fontSize: 15 }}>

          <Section title="1. Identificación del Comercio">
            <p>
              El presente sitio web es operado por <strong>Sociedad de Inversiones Ángeles SPA</strong>,
              RUT <strong>78.075.241-6</strong>, con domicilio en La Paloma 1982 SN, La Pintana,
              Santiago, Región Metropolitana, Chile.
            </p>
            <p>
              El uso del sitio web <strong>www.pieldeangel.cl</strong> y la realización de
              compras implica la aceptación íntegra de los presentes Términos y Condiciones.
            </p>
          </Section>

          <Section title="2. Productos y Precios">
            <p>
              Todos los precios indicados en el sitio están expresados en <strong>pesos chilenos (CLP)</strong>
              e incluyen IVA cuando corresponda. Nos reservamos el derecho de modificar precios
              sin previo aviso, siendo siempre válido el precio vigente al momento de efectuar
              la compra.
            </p>
            <p>
              Las imágenes de los productos son referenciales. Nos esforzamos por representar
              fielmente los colores y texturas, pero pueden existir variaciones menores según
              el dispositivo utilizado.
            </p>
          </Section>

          <Section title="3. Proceso de Compra y Pago">
            <p>
              Las compras se realizan a través del sitio web seleccionando los productos
              deseados y completando el formulario de datos de despacho. El pago se procesa
              de forma segura mediante <strong>WebPay Plus de Transbank</strong>, plataforma
              certificada para transacciones con tarjetas de crédito y débito chilenas.
            </p>
            <p>
              Una vez confirmado el pago, recibirás un correo electrónico con el resumen de
              tu pedido. Si no lo recibes en 30 minutos, revisa tu carpeta de spam o contáctanos.
            </p>
          </Section>

          <Section title="4. Despacho y Envío">
            <ul>
              <li><strong>Santiago Urbano</strong> (dentro del círculo de Américo Vespucio): despacho los días sábados. Costo: $2.990. Envío gratis en compras desde $40.000.</li>
              <li><strong>Regiones</strong> (Copiapó a Puerto Montt): envío por Blue Express o Starken. El costo del envío no se cobra en el sitio: lo pagas directamente al transportista cuando recibes tu pedido. El plazo de entrega depende del transportista (2–5 días hábiles).</li>
            </ul>
            <p>
              Los pedidos se preparan una vez confirmado el pago. El tiempo de despacho puede
              variar según disponibilidad de stock.
            </p>
          </Section>

          <Section title="5. Derecho a Retracto">
            <p>
              De acuerdo a la <strong>Ley N° 19.496 sobre Protección de los Derechos de los Consumidores</strong>,
              el cliente tiene derecho a retractarse de la compra dentro de los <strong>10 días hábiles</strong>
              siguientes a la recepción del producto, siempre que este no haya sido abierto,
              usado ni deteriorado.
            </p>
            <p>
              Para ejercer este derecho, comunícate con nosotros a través de WhatsApp o al
              correo indicado en el sitio, indicando tu número de orden. Los gastos de devolución
              son de cargo del consumidor, salvo que el producto presente defectos.
            </p>
          </Section>

          <Section title="6. Cambios y Devoluciones">
            <p>
              Aceptamos cambios y devoluciones en los siguientes casos:
            </p>
            <ul>
              <li>Producto defectuoso o dañado al momento de la entrega.</li>
              <li>Producto incorrecto enviado por error nuestro.</li>
              <li>Ejercicio del derecho a retracto dentro del plazo legal.</li>
            </ul>
            <p>
              No se aceptan devoluciones de productos de uso personal (cremas, sueros, mascarillas)
              que hayan sido abiertos, por razones de higiene, salvo que presenten defectos de fabricación.
            </p>
          </Section>

          <Section title="7. Reservas de servicios a domicilio">
            <p>
              Para reservar una hora de atención a domicilio se solicita un <strong>abono de $20.000</strong>, que se
              descuenta del valor total del servicio. El abono confirma la reserva.
            </p>
            <ul>
              <li><strong>Dirección y zona:</strong> el servicio está disponible en las comunas y sectores informados en el sitio.
                La dirección se confirma antes de coordinar la cita. Para algunas comunas y sectores alejados se aplica un recargo de <strong>$7.000</strong> por concepto de traslado.</li>
              <li><strong>Reagendamiento:</strong> puedes solicitar un cambio de fecha avisando con al menos 24 horas de anticipación. El abono se mantiene para la nueva reserva, sujeto a disponibilidad.</li>
              <li><strong>Cancelaciones:</strong> las cancelaciones con menos de 24 horas de anticipación implican la pérdida del abono.</li>
              <li><strong>Pago del saldo:</strong> el monto restante se paga el día de la atención, una vez finalizado el servicio.</li>
            </ul>
          </Section>

          <Section title="8. Privacidad y Protección de Datos">
            <p>
              Los datos personales recopilados durante la compra (nombre, correo, teléfono,
              dirección) son utilizados exclusivamente para procesar y despachar tu pedido,
              y para enviarte información relevante sobre tu compra.
            </p>
            <p>
              Solo compartimos lo necesario con quienes nos ayudan a operar: Transbank para el pago,
              las empresas de transporte para el despacho y los proveedores tecnológicos del sitio.
              Tus datos son tratados conforme a la
              <strong> Ley N° 19.628 de Protección de la Vida Privada</strong> de Chile.
            </p>
            <p>
              El detalle de qué datos recopilamos, con quién los compartimos y cómo ejercer tus derechos
              está en nuestra <Link href="/privacidad" style={{ color: "var(--rosa-deep)" }}>Política de Privacidad</Link>.
            </p>
          </Section>

          <Section title="9. Cookies">
            <p id="cookies">
              Usamos cookies propias y esenciales para que el sitio funcione correctamente:
              mantener tu carro de compras y, en el panel administrativo, la sesión de acceso.
              Estas cookies no requieren tu consentimiento por ser estrictamente necesarias.
            </p>
            <p>
              Actualmente no usamos cookies de publicidad ni de terceros (como Meta Pixel o
              Google Ads). Medimos las visitas de forma anónima y sin cookies mediante
              Vercel Analytics. Si en el futuro incorporamos cookies de análisis o publicidad,
              te lo pediremos explícitamente mediante el aviso de cookies del sitio, y podrás
              aceptarlas o rechazarlas.
            </p>
          </Section>

          <Section title="10. Responsabilidad">
            <p>
              Piel de Ángel no se hace responsable por retrasos ocasionados por las empresas
              de transporte, fuerza mayor o errores en los datos de envío proporcionados
              por el cliente.
            </p>
          </Section>

          <Section title="11. Legislación Aplicable">
            <p>
              Los presentes Términos y Condiciones se rigen por las leyes de la República de Chile.
              Cualquier controversia será sometida a la jurisdicción de los tribunales ordinarios
              de justicia de Santiago de Chile.
            </p>
          </Section>

          <Section title="12. Contacto">
            <p>
              Para consultas, reclamos o ejercer tus derechos como consumidor:
            </p>
            <ul>
              <li>WhatsApp: disponible en el sitio web</li>
              <li>Instagram: disponible en el sitio web</li>
            </ul>
            <p style={{ marginTop: 8 }}>
              También puedes recurrir al <strong>SERNAC</strong> (Servicio Nacional del Consumidor)
              en <strong>sernac.cl</strong> o al teléfono 800 700 100.
            </p>
          </Section>

        </div>
      </div>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 36 }}>
      <h2 style={{
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        fontSize: 20,
        fontWeight: "normal",
        color: "var(--negro-soft)",
        margin: "0 0 12px",
        paddingBottom: 8,
        borderBottom: "1px solid var(--gris-suave)",
      }}>
        {title}
      </h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {children}
      </div>
    </section>
  );
}
