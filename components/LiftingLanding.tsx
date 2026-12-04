import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsappFloat from "@/components/WhatsappFloat";
import CartDrawer from "@/components/CartDrawer";
import Toast from "@/components/Toast";
import AntesDespues from "@/components/lp/AntesDespues";
import { getApprovedReviews, type Review } from "@/lib/reviews-db";
import { COMUNAS, type ServicioLP } from "@/data/servicios-lp";
import { AGENDA_WEB_VISIBLE, waLink } from "@/lib/reservas";
import { faqCompleta, fotoYOtros, jsonLdServicio } from "@/lib/servicio-lp-datos";

// Página de servicio con diseño especial (hoy solo lifting, `premium: true` en data/servicios-lp.ts).
// Mismos textos que la página normal (los que Tere edita en el panel y los que lee Google), con otra
// puesta en escena: foto a sangre, franja de datos, texto editorial, reseñas reales y franja oscura.

/** Nombre tal como lo escribió la clienta, solo ordenado: sin puntos sueltos y con mayúscula inicial. */
function nombreLimpio(n: string) {
  return n
    .replace(/\.\s+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" ");
}

/** Texto de la reseña sin espacios repetidos; si es muy larga, su primer párrafo o un corte en una frase. */
function extracto(t: string) {
  const limpio = t.replace(/[ \t]+/g, " ").replace(/ ([,.!])/g, "$1").trim();
  if (limpio.length <= 300) return limpio;
  const primero = limpio.split(/\n+/)[0].trim();
  if (primero.length <= 300) return primero;
  const corte = primero.slice(0, 300);
  const fin = Math.max(corte.lastIndexOf(". "), corte.lastIndexOf("! "));
  return (fin > 120 ? corte.slice(0, fin + 1) : corte.trimEnd()) + "…";
}

export default async function LiftingLanding({ s, zonas = COMUNAS }: { s: ServicioLP; zonas?: string[] }) {
  const wa = waLink(s.waTexto);
  const faq = faqCompleta(s, zonas);
  const { foto, otros } = await fotoYOtros(s);
  const jsonLd = jsonLdServicio(s, zonas, faq, foto);
  const hayAntesDespues = Boolean(s.fotoAntes && s.fotoDespues);

  // Reseñas aprobadas que hablan del lifting (las mismas que se ven en el inicio).
  let resenas: Review[] = [];
  try {
    resenas = (await getApprovedReviews()).filter((r) => /lift/i.test(r.texto)).slice(0, 3);
  } catch {
    // Sin base de datos (por ejemplo al compilar) la página sale sin reseñas.
  }

  // La versión liviana de la foto solo vale mientras la foto del panel sea la misma.
  const opt = foto && s.fotoOptimizada?.origen === foto ? s.fotoOptimizada : null;
  const alt = `${s.nombre} a domicilio — Piel de Ángel`;

  const acciones = (texto: string) =>
    AGENDA_WEB_VISIBLE ? (
      <>
        <Link href="/#agenda" className="lpp-boton">
          <i className="fa-regular fa-calendar" aria-hidden="true" /> Reservar hora
        </Link>
        <a href={wa} className="lpp-boton lpp-boton-linea" target="_blank" rel="noopener noreferrer">
          <i className="fa-brands fa-whatsapp" aria-hidden="true" /> Escribir por WhatsApp
        </a>
      </>
    ) : (
      <a href={wa} className="lpp-boton" target="_blank" rel="noopener noreferrer">
        <i className="fa-brands fa-whatsapp" aria-hidden="true" /> {texto}
      </a>
    );

  return (
    <>
      <Navbar />
      <main className="lpp">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        <section className="lpp-hero">
          <div className={`lpp-wrap lpp-hero-grid${foto ? "" : " sin-foto"}`}>
            <div className="lpp-hero-texto">
              <span className="eyebrow lpp-entra">Estética a domicilio</span>
              <h1>
                {/* El espacio no se ve (el <em> va en otra línea), pero sin él Google lee "pestañasa domicilio". */}
                <span className="lpp-mascara"><span>{s.h1}</span></span>{" "}
                <em className="lpp-mascara"><span>{s.h1em}</span></em>
              </h1>
              <p className="lpp-lead lpp-entra">{s.lead}</p>
              <div className="lpp-acciones lpp-entra">{acciones("Consulta precio y horarios")}</div>
              {!AGENDA_WEB_VISIBLE && <p className="lpp-nota lpp-entra">Te respondemos por WhatsApp, sin compromiso.</p>}
            </div>
            {foto && (
              <div className="lpp-hero-visual">
                {/* Dos capas detrás de la foto que se mueven a otra velocidad al bajar: dan la profundidad. */}
                <span className="lpp-capa-fondo" aria-hidden="true" />
                <span className="lpp-capa-marco" aria-hidden="true" />
                <div className="lpp-hero-foto">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={opt?.src ?? foto}
                    srcSet={opt?.srcSet}
                    sizes={opt ? "(max-width: 860px) 92vw, 430px" : undefined}
                    alt={alt}
                    fetchPriority="high"
                  />
                </div>
              </div>
            )}
          </div>
        </section>

        {s.datos && s.datos.length > 0 && (
          <section className="lpp-datos" aria-label="En resumen">
            <ul>
              {s.datos.map((d) => (
                <li key={d.valor}>
                  <strong>{d.valor}</strong>
                  <span>{d.texto}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="lpp-seccion">
          <div className="lpp-wrap lpp-dos">
            <h2>{s.queEs.titulo}</h2>
            <p className="lpp-grande">{s.queEs.texto}</p>
          </div>
        </section>

        <section className="lpp-seccion lpp-sesion">
          <div className="lpp-wrap lpp-dos">
            <div>
              <h2>Cómo es la sesión</h2>
              <p>{s.sesion}</p>
            </div>
            {s.pasos && s.pasos.length > 0 && (
              <ol className="lpp-pasos">
                {s.pasos.map((p, i) => (
                  <li key={p.titulo}>
                    <span className="lpp-paso-n" aria-hidden="true">{i + 1}</span>
                    <div>
                      <h3>{p.titulo}</h3>
                      <p>{p.texto}</p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
          {s.foto2 && (
            <figure className="lpp-wrap lpp-foto2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.foto2} alt={`${s.nombre} a domicilio, durante la sesión`} loading="lazy" />
            </figure>
          )}
        </section>

        <section className="lpp-seccion lpp-parati">
          <div className="lpp-wrap">
            <h2>Es para ti si…</h2>
            <ul>
              {s.paraTi.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </section>

        {resenas.length > 0 && (
          <section className="lpp-seccion lpp-resenas">
            <div className="lpp-wrap">
              <h2>Lo que cuentan de su lifting</h2>
              <div className="lpp-citas">
                {resenas.map((r) => (
                  <figure key={r.id}>
                    <blockquote>{extracto(r.texto)}</blockquote>
                    <figcaption>
                      <span className="lpp-corazones" role="img" aria-label={`${r.corazones} de 5 corazones`}>
                        {Array.from({ length: 5 }, (_, i) => (
                          <i key={i} className={`fa-${i < r.corazones ? "solid" : "regular"} fa-heart`} aria-hidden="true" />
                        ))}
                      </span>
                      {nombreLimpio(r.nombre)}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {hayAntesDespues && (
          <section className="lpp-seccion lpp-ad">
            <div className="lpp-wrap">
              <h2>Antes y después</h2>
              <p>Desliza la línea para comparar.</p>
              <AntesDespues antes={s.fotoAntes!} despues={s.fotoDespues!} nombre={s.nombre} />
            </div>
          </section>
        )}

        {s.porQue && (
          <section className="lpp-banda">
            <div className="lpp-wrap">
              <div className="lpp-dos lpp-banda-cabeza">
                <h2>{s.porQue.titulo}</h2>
                <p>{s.porQue.intro}</p>
              </div>
              <div className="lpp-vs" role="table" aria-label={s.porQue.titulo}>
                <div className="lpp-vs-fila lpp-vs-cabecera" role="row">
                  <span role="columnheader" />
                  <span role="columnheader" className="lpp-vs-este">{s.porQue.este}</span>
                  <span role="columnheader">{s.porQue.otro}</span>
                </div>
                {s.porQue.filas.map((f) => (
                  <div className="lpp-vs-fila" role="row" key={f.tema}>
                    <span role="rowheader" className="lpp-vs-tema">{f.tema}</span>
                    <span role="cell" className="lpp-vs-este">{f.este}</span>
                    <span role="cell">{f.otro}</span>
                  </div>
                ))}
              </div>
              <p className="lpp-vs-nota">{s.porQue.nota}</p>
              <div className="lpp-banda-cta">
                <p>¿No sabes cuál te conviene? Escríbenos y te ayudamos a decidir.</p>
                <a href={wa} className="lpp-boton lpp-boton-rosa" target="_blank" rel="noopener noreferrer">
                  <i className="fa-brands fa-whatsapp" aria-hidden="true" /> Consulta aquí
                </a>
              </div>
            </div>
          </section>
        )}

        <section className="lpp-seccion">
          <div className="lpp-wrap lpp-dos">
            <h2>Zonas de atención a domicilio</h2>
            <ul className="lpp-comunas">
              {zonas.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="lpp-seccion lpp-faq-seccion">
          <div className="lpp-wrap lpp-dos">
            <h2>Preguntas frecuentes</h2>
            <div className="lpp-faq">
              {faq.map(({ q, a }) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="lpp-final">
          <div className="lpp-wrap">
            <h2>Reserva tu {s.nombre.toLowerCase()}</h2>
            <p>
              {AGENDA_WEB_VISIBLE
                ? "Elige tu horario y te confirmamos por WhatsApp."
                : "Escríbenos por WhatsApp y te contamos el valor, lo que incluye y los horarios disponibles. Sin compromiso."}
            </p>
            <div className="lpp-acciones">{acciones("Reservar por WhatsApp")}</div>
          </div>
        </section>

        <div className="lpp-wrap lpp-pie">
          {otros.length > 0 && (
            <p>
              Otros servicios a domicilio:{" "}
              {otros.map((o, i) => (
                <span key={o.slug}>
                  {i > 0 && ", "}
                  <Link href={`/${o.slug}`}>{o.nombre}</Link>
                </span>
              ))}
            </p>
          )}
          <p>
            Mira también: <Link href="/#servicios">todos los servicios</Link>, <Link href="/#productos">la tienda</Link> y{" "}
            <Link href="/consejos">consejos de piel</Link>.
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
