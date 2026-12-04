import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsappFloat from "@/components/WhatsappFloat";
import CartDrawer from "@/components/CartDrawer";
import Toast from "@/components/Toast";
import VideoResultado from "@/components/lp/VideoResultado";
import AntesDespues from "@/components/lp/AntesDespues";
import { getAllServicios } from "@/lib/services-db";
import { COMUNAS, SERVICIOS_LP, type ServicioLP } from "@/data/servicios-lp";
import { AGENDA_WEB_VISIBLE, PRECIOS_SERVICIOS_VISIBLES, FAQ_CUANTO_WHATSAPP, waLink } from "@/lib/reservas";

const SITE = "https://www.pieldeangel.cl";

export default async function ServicioLanding({ s, zonas = COMUNAS }: { s: ServicioLP; zonas?: string[] }) {
  const url = `${SITE}/${s.slug}`;
  const wa = waLink(s.waTexto);
  const hayAntesDespues = Boolean(s.fotoAntes && s.fotoDespues);

  const faq = [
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

  let foto = "";
  let otros: ServicioLP[] = [];
  try {
    const servicios = await getAllServicios();
    const publicados = servicios.filter((x) => x.status === "published");
    const propio = publicados.find((x) => s.match.test(x.title));
    foto = propio?.thumbnail ?? "";
    // Solo se enlazan páginas de servicios que Tere tiene publicados, para no llevar a una página oculta.
    otros = SERVICIOS_LP.filter((o) => o.slug !== s.slug && publicados.some((p) => o.match.test(p.title)));
  } catch {}

  // Fotos del servicio para Google (la de portada primero): le sirven para elegir la miniatura.
  const fotosLd = [foto, s.foto2].filter((x): x is string => Boolean(x));

  const jsonLd = {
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
              // La foto va en un arco con dos capas detrás que se mueven a distinto ritmo al bajar: da profundidad.
              <div className="lp-escena">
                <span className="lp-capa lp-capa-brillo" aria-hidden="true" />
                <span className="lp-capa lp-capa-arco" aria-hidden="true" />
                <span className="lp-capa lp-capa-linea" aria-hidden="true" />
                <div className="lp-photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={foto} alt={`${s.nombre} a domicilio — Piel de Ángel`} fetchPriority="high" />
                </div>
                {s.destacado && (
                  <span className="lp-destacado">
                    <i className="fa-regular fa-clock" aria-hidden="true" /> {s.destacado}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {(s.video || hayAntesDespues) && (
          <section className="lp-resultado">
            <div className="container">
              {s.video && (
                <div className="lp-resultado-fila">
                  <figure className="lp-video-marco">
                    <span className="lp-capa lp-capa-linea" aria-hidden="true" />
                    <VideoResultado
                      src={s.video.src}
                      poster={s.video.poster}
                      etiqueta={`Video: resultado real de un ${s.nombre.toLowerCase()} de Piel de Ángel`}
                    />
                  </figure>
                  <div className="lp-resultado-texto">
                    <h2>{s.video.titulo}</h2>
                    <p>{s.video.texto}</p>
                    <a href={wa} className="btn-primary" target="_blank" rel="noopener noreferrer">
                      <i className="fa-brands fa-whatsapp" /> Consulta precio y horarios
                    </a>
                  </div>
                </div>
              )}
              {hayAntesDespues && (
                <div className="lp-ad">
                  <h2>Antes y después</h2>
                  <p>Desliza la línea para comparar.</p>
                  <AntesDespues antes={s.fotoAntes!} despues={s.fotoDespues!} nombre={s.nombre} />
                </div>
              )}
            </div>
          </section>
        )}

        <div className="container">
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
            <ul className="lp-parati">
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
