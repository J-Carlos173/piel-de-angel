import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsappFloat from "@/components/WhatsappFloat";
import CartDrawer from "@/components/CartDrawer";
import Toast from "@/components/Toast";
import { COMUNAS, type ServicioLP } from "@/data/servicios-lp";
import { AGENDA_WEB_VISIBLE, waLink } from "@/lib/reservas";
import { faqCompleta, fotoYOtros, jsonLdServicio } from "@/lib/servicio-lp-datos";

export default async function ServicioLanding({ s, zonas = COMUNAS }: { s: ServicioLP; zonas?: string[] }) {
  const wa = waLink(s.waTexto);
  const faq = faqCompleta(s, zonas);
  const { foto, otros } = await fotoYOtros(s);
  const jsonLd = jsonLdServicio(s, zonas, faq, foto);

  return (
    <>
      <Navbar />
      <main className="lp">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <div className="container">
          <div className={`lp-hero${foto ? "" : " sin-foto"}`}>
            <div>
              <span className="eyebrow">Estética a domicilio</span>
              <h1>
                {/* El espacio no se ve (el <em> va en otra línea), pero sin él Google lee "pestañasa domicilio". */}
                {s.h1}{" "}
                <em>{s.h1em}</em>
              </h1>
              <p className="lp-lead">{s.lead}</p>
              <div className="lp-actions">
                {AGENDA_WEB_VISIBLE ? (
                  <>
                    <a href="/#agenda" className="btn-primary">
                      <i className="fa-regular fa-calendar" /> Reservar Hora
                    </a>
                    <a href={wa} className="btn-secondary" target="_blank" rel="noopener noreferrer">
                      <i className="fa-brands fa-whatsapp" /> Escribir por WhatsApp
                    </a>
                  </>
                ) : (
                  <a href={wa} className="btn-primary" target="_blank" rel="noopener noreferrer">
                    <i className="fa-brands fa-whatsapp" /> Consulta precio y horarios
                  </a>
                )}
              </div>
              {!AGENDA_WEB_VISIBLE && (
                <p className="lp-wa-nota">Te respondemos por WhatsApp, sin compromiso. Pregunta lo que quieras.</p>
              )}
            </div>
            {foto && (
              <div className="lp-photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={foto} alt={`${s.nombre} a domicilio — Piel de Ángel`} />
              </div>
            )}
          </div>

          <div className="lp-body">
            <h2>{s.queEs.titulo}</h2>
            <p>{s.queEs.texto}</p>

            <h2>Cómo es la sesión</h2>
            <p>{s.sesion}</p>

            {s.foto2 && (
              <figure className="lp-foto2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.foto2} alt={`${s.nombre} a domicilio, durante la sesión`} loading="lazy" />
              </figure>
            )}

            <h2>Es para ti si…</h2>
            <ul>
              {s.paraTi.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>

            {s.porQue && (
              <section className="lp-porque">
                <h2>{s.porQue.titulo}</h2>
                <p>{s.porQue.intro}</p>
                <div className="lp-vs" role="table" aria-label={s.porQue.titulo}>
                  <div className="lp-vs-fila lp-vs-cabecera" role="row">
                    <span role="columnheader" />
                    <span role="columnheader" className="lp-vs-este">{s.porQue.este}</span>
                    <span role="columnheader">{s.porQue.otro}</span>
                  </div>
                  {s.porQue.filas.map((f) => (
                    <div className="lp-vs-fila" role="row" key={f.tema}>
                      <span role="rowheader" className="lp-vs-tema">{f.tema}</span>
                      <span role="cell" className="lp-vs-este">
                        <i className="fa-solid fa-check" aria-hidden="true" /> {f.este}
                      </span>
                      <span role="cell">{f.otro}</span>
                    </div>
                  ))}
                </div>
                <p className="lp-vs-nota">{s.porQue.nota}</p>
                <div className="lp-wa-mini">
                  <p>¿No sabes cuál te conviene? Escríbenos y te ayudamos a decidir.</p>
                  <a href={wa} className="btn-primary" target="_blank" rel="noopener noreferrer">
                    <i className="fa-brands fa-whatsapp" /> Consulta aquí
                  </a>
                </div>
              </section>
            )}

            <h2>Zonas de atención a domicilio</h2>
            <div className="lp-chips">
              {zonas.map((c) => (
                <span key={c} className="lp-chip">{c}</span>
              ))}
            </div>

            <h2>Preguntas frecuentes</h2>
            <div className="lp-faq">
              {faq.map(({ q, a }) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>

            <div className="lp-cta">
              <h2 style={{ marginTop: 0 }}>Reserva tu {s.nombre.toLowerCase()}</h2>
              <p>
                {AGENDA_WEB_VISIBLE
                  ? "Elige tu horario y te confirmamos por WhatsApp."
                  : "Escríbenos por WhatsApp y te contamos el valor, lo que incluye y los horarios disponibles. Sin compromiso."}
              </p>
              <div className="lp-actions" style={{ justifyContent: "center", marginTop: 20 }}>
                {AGENDA_WEB_VISIBLE ? (
                  <>
                    <a href="/#agenda" className="btn-primary">
                      <i className="fa-regular fa-calendar" /> Reservar Hora
                    </a>
                    <a href={wa} className="btn-secondary" target="_blank" rel="noopener noreferrer">
                      <i className="fa-brands fa-whatsapp" /> WhatsApp
                    </a>
                  </>
                ) : (
                  <a href={wa} className="btn-primary" target="_blank" rel="noopener noreferrer">
                    <i className="fa-brands fa-whatsapp" /> Reservar por WhatsApp
                  </a>
                )}
              </div>
            </div>

            {otros.length > 0 && (
              <>
                <h2>Otros servicios a domicilio</h2>
                <div className="lp-chips">
                  {otros.map((o) => (
                    <a key={o.slug} href={`/${o.slug}`} className="lp-chip lp-chip-link">
                      {o.nombre}
                    </a>
                  ))}
                </div>
              </>
            )}

            <p className="lp-related">
              Mira también: <a href="/#servicios">todos los servicios</a> · <a href="/#productos">la tienda</a> ·{" "}
              <a href="/consejos">consejos de piel</a>
            </p>
          </div>
        </div>
      </main>
      <Footer />
      <WhatsappFloat />
      <CartDrawer />
      <Toast />
    </>
  );
}
