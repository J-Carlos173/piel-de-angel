@AGENTS.md

# Piel de Ángel — contexto del proyecto

Sitio y tienda online de un negocio real de estética a domicilio en Santiago Oriente (Chile),
de Teresita ("Tere"). Carlos es el intermediario técnico y da las instrucciones. Este documento
existe para que cualquier sesión nueva (de Claude o de otra IA) tenga el contexto que normalmente
se pierde entre conversaciones. Si algo de acá queda desactualizado, corrígelo — vale más que se
mantenga al día que completo.

## Stack

- Next.js 16 (App Router), React 19, TypeScript, sin librerías de estilos (CSS plano en
  `app/globals.css`, estilos inline en los paneles de admin).
- Base de datos: Neon Postgres, vía `@neondatabase/serverless` en `lib/db.ts` (`getDb()`, tagged
  templates `sql\`...\``). Tablas se crean solas con `ensureXTable()` al primer uso — no hay
  migraciones aparte.
- Hosting: Vercel. Imágenes: Vercel Blob (subidas desde los paneles de admin, con reducción de
  tamaño en el navegador antes de subir).
- Pagos: Transbank WebPay Plus (`transbank-sdk`).
- Correo: Gmail vía `nodemailer` (`lib/email.ts`).
- Agenda: Google Calendar API (`googleapis`), solo para "ocupado/libre" — el horario de atención
  en sí NO vive en Google Calendar, ver más abajo.
- Dos superficies de IA real (Anthropic SDK, model `claude-opus-4-5`): el asistente de
  `/admin/ai` (con herramientas propias, ver abajo) y este mismo Claude Code trabajando por fuera.

**Nota:** Medusa fue descartado y eliminado (2026-10-11): ya no hay backend ni variables
`MEDUSA_*` en el código. El archivo `lib/medusa.ts` conserva el nombre por historia, pero solo
llama a `/api/products`, que es nuestra propia ruta contra Neon.

## Los dos "Asistentes IA" — no confundirlos

1. **`/admin/pedidos`** ("Asistente IA" con PIN, `159632` por defecto vía `PEDIDOS_PIN`): Tere
   escribe un pedido ahí, queda en la tabla `ia_pedidos`. Un vigilante local en el computador de
   Carlos (`C:\Users\Cato\Desktop\Panel Escucha Pedidos\watcher.sh`, dashboard en
   `localhost:4747`) revisa la tabla cada ~5s y avisa cuando hay uno nuevo. **No hay IA automática
   acá**: es Carlos (vía Claude Code) quien lee y responde a mano con un PATCH a
   `/api/admin/pedidos` (`estado`, `respuesta`, y `con_cambio: false` si la respuesta no implicó
   ningún cambio de código, para que no se muestre la animación de "subiendo a producción").
2. **`/admin/ai`** (`app/api/admin/ai/route.ts`): un agente con Claude real y herramientas
   (`ver_resenas`, `aprobar_resena`, `eliminar_resena`, `ocultar_resena`, `ver_servicios`,
   `crear_servicio`, `actualizar_servicio`, `eliminar_servicio`, `ver_estadisticas`, `ver_agenda`,
   `ver_productos`, `actualizar_producto`) que actúa directo sobre la base de datos, sin pasar por
   Carlos. No está claro cuánto lo usa Tere en la práctica — vale la pena preguntarle.

## Autenticación del panel

- Sesión de admin: cookie `admin_auth` = HMAC-SHA256 de `ADMIN_PASSWORD` (no la contraseña en
  claro ni en base64). Ver `lib/admin-token.ts`, `lib/admin-auth.ts` (rutas API) y `middleware.ts`
  (páginas `/admin/*`, recalcula el mismo HMAC con Web Crypto porque el middleware no corre en
  Node runtime).
- El panel acepta `ADMIN_PASSWORD` o una segunda clave guardada en `settings.admin_password_2`
  (ver `/api/admin/password-secundaria`).
- El PIN de `/admin/pedidos` se verifica en el servidor (`/api/admin/pedidos/pin`), no viaja en el
  bundle del navegador.

## Mapa de paneles admin (`app/admin/*`)

| Ruta | Para qué |
|---|---|
| `/admin` | Dashboard con tarjetas a todo lo demás, más KPIs de ventas |
| `/admin/pedidos` | Chat con Tere (ver arriba), PIN propio |
| `/admin/ai` | Asistente IA en vivo con herramientas (ver arriba) |
| `/admin/productos` | CRUD de productos, foto, stock, % de descuento |
| `/admin/servicios` | CRUD de servicios; botón Publicado/Borrador, botón En portada/Sin portada |
| `/admin/servicios/paginas` | Editor del texto de cada página de servicio (`/lifting-de-pestanas`, etc.) y de las comunas de atención (compartidas, `settings.zonas_domicilio`) |
| `/admin/agenda` | Citas próximas/historial, bloquear horas puntuales, **Horario de atención** (qué días y entre qué horas se puede reservar — ver abajo) |
| `/admin/consejos` | CRUD de los tips de `/consejos` y del carrusel del inicio |
| `/admin/promos-web` | CRUD de las tarjetas de la sección Promociones del inicio (concursos/avisos) — no confundir con `/admin/promos` |
| `/admin/promos` | Códigos de descuento del checkout |
| `/admin/reviews` | Moderar reseñas de clientas (pendiente/aprobada) |
| `/admin/contenido` | Editor de texto/imagen del Hero, Sobre Nosotros y encabezado de la Tienda |
| `/admin/fondos` | Fondo animado de ambiente para todos los paneles de admin |
| `/admin/tareas` | Lista de tareas/notas pendientes del proyecto (sembrada una vez, editable) |
| `/admin/notificaciones` | Qué correos automáticos recibe Tere (citas, compras, seguridad) |
| `/admin/ordenes`, `/admin/ventas`, `/admin/analytics` | Historial de compras, reportes por zona/producto, visitas al sitio (propio, sin cookies) |
| `/admin/password` | Cambiar la contraseña del panel |

## Reglas de negocio que no se ven a simple vista

- **Reservas solo por WhatsApp (desde 2026-11-29, decisión de Carlos):** la agenda web está oculta
  y los precios de los servicios no se muestran; todos los botones de reserva abren WhatsApp.
  Interruptores en `lib/reservas.ts` (`AGENDA_WEB_VISIBLE`, `PRECIOS_SERVICIOS_VISIBLES`): con
  `true` vuelve todo como antes. Mientras estén en `false`, la respuesta "¿Cuánto cuesta y cómo
  reservo?" que Tere edita en `/admin/servicios/paginas` no se muestra (queda guardada). La
  comparación "¿Por qué lifting y no extensiones?" vive en `data/servicios-lp.ts` (`porQue`).
  Los precios de la tienda de productos no cambian.

- **Precios y envío se calculan siempre en el servidor** (`app/api/checkout/create/route.ts`,
  usando `getPublishedProducts()` + `precioFinal()` + `calcularEnvio()`). Lo que manda el
  navegador nunca se usa para cobrar — esto fue un agujero de seguridad real que se cerró.
- **Horario de atención**: editable en `/admin/agenda` → pestaña "Horario de atención", guardado
  en `settings.horario_agenda` (`lib/horario-agenda.ts` + `lib/horario-agenda-shared.ts`, este
  último sin acceso a datos para poder importarse también en componentes de cliente). Google
  Calendar **no** define el horario, solo bloquea horas ya ocupadas ahí.
- **Páginas de servicio** (`/lifting-de-pestanas`, `/limpieza-facial-profunda`, etc.): son 6
  categorías fijas en `data/servicios-lp.ts` (cada una con un `RegExp` que la relaciona con el
  `title` del servicio real en la tabla `servicios`). La página se oculta sola (redirect a
  `/#servicios`, `noindex`) si el servicio correspondiente está en "Borrador". El texto de cada
  página es editable y se guarda como *override* en `settings.servicios_lp_contenido`
  (`lib/servicios-lp-content.ts`), sin perder el original si se borra el override.
  Las 5 páginas normales usan `components/ServicioLanding.tsx` (clases `.lp-*`). **Solo lifting**
  (`premium: true` en `data/servicios-lp.ts`) usa su propio diseño editorial,
  `components/LiftingLanding.tsx` (clases `.lpp-*` en `app/globals.css`): foto en un marco
  contenido (máx. 430 px) con dos capas detrás que se mueven a otra velocidad al bajar, franja de
  datos (`datos`), pasos de la sesión (`pasos`), reseñas aprobadas que mencionan "lift", franja
  oscura con la comparación y cierre oscuro. La foto **nunca** a todo el ancho ni de fondo: es un
  primer plano de un ojo y en pantallas anchas queda gigante (Carlos lo rechazó). Movimiento solo
  con CSS (entrada al abrir + `animation-timeline: scroll()/view()`), apagado con
  `prefers-reduced-motion`; probar en 1280, 1440, 1920, 2560 y celular antes de publicar. Lo que comparten
  ambas (FAQ completa, foto del panel, otros servicios, JSON-LD) está en `lib/servicio-lp-datos.ts`.
  Un cambio de diseño pedido "para lifting" va solo en `.lpp-*`/LiftingLanding, nunca en `.lp-*`.
  La portada usa copias WebP livianas (`public/images/lifting/hero-*.webp`, `fotoOptimizada`), que
  solo se usan mientras la foto del panel sea la misma (`fotoOptimizada.origen`); si Tere la
  cambia, se muestra la suya tal cual (y conviene regenerar las WebP).
  El comparador "Antes y después" (`components/lp/AntesDespues.tsx`) solo aparece si Tere sube
  las dos fotos en `/admin/servicios/paginas` (`fotoAntes`/`fotoDespues` en el override). Nunca
  rellenar el antes/después con fotos inventadas o de otra persona: tienen que ser de una clienta
  real de Tere.
- **Páginas de producto** (`/producto/[slug]`): se generan solas para cada producto publicado
  (slug = nombre + 8 caracteres del id, `lib/slug.ts`). Sin producto → redirect a `/tienda`.
- **Foto del Hero (portada)**: rota entre las fotos de los servicios que tengan el flag
  `en_portada = true` (columna en `servicios`). Si ninguno está marcado, usa la imagen de
  `/admin/contenido`; si esa tampoco existe, la portada va sin imagen (layout centrado).
- **Patrón "sembrar una vez"**: varias tablas (`consejos`, `promos_web`, `admin_tareas`) se
  llenan con datos iniciales solo si `settings.<algo>_semilla` no existe todavía — así, si Tere
  borra todo, no vuelve a aparecer el contenido de ejemplo en el próximo deploy.
- **Comunas de atención a domicilio**: una sola lista compartida (`settings.zonas_domicilio`,
  default en `data/servicios-lp.ts` → `COMUNAS`), usada en el inicio, en las 6 páginas de
  servicio y en su FAQ/JSON-LD. Se edita en un solo lugar (`/admin/servicios/paginas`) y se
  refleja en todos.

- **Contador propio de visitas y clics en WhatsApp** (`PageTracker`, `ClickTracker`, `/api/track*`):
  no cuenta robots ni navegadores automáticos (`lib/no-contar.ts`, la misma regla que Fibras) ni
  un navegador marcado con `?no_contar=1` (queda guardado en ese navegador; `?no_contar=0` lo
  desmarca). **Al revisar el sitio en vivo con Playwright, entrar siempre con `?no_contar=1`**: el
  Chrome de Playwright no se declara automático y, si no, suma visitas falsas a las cifras de Tere.
  Si igual se cuela una visita de prueba: `POST /api/admin/visitas` (sesión del panel) con
  `{ path, fecha: "AAAA-MM-DD", restar }` resta esas visitas sin bajar de 0. **Nunca usar
  `/api/admin/reset-data`** para esto: borra todo el contador, las órdenes y las reseñas.
  Cada clic se guarda con su botón (`origen`): `flotante`, `burbuja`, `pie` o `contenido`.
- **Burbuja de WhatsApp** (`components/WhatsappFloat.tsx`, desde 2026-12-04): a los 7 s en la
  página aparece "escribiendo…" y luego una pregunta según la página (en un servicio: precio y
  horas de esta semana), con un globito rojo "1" sobre el botón verde. Sale una vez por página en
  cada visita, no vuelve en la visita si la cierran con la ×, espera a que se responda el aviso de
  cookies y no aparece en `/admin`. Sus clics se cuentan como `burbuja` (en el panel: "mensaje
  junto al botón verde"). Las frases están en `mensajePara()`.
- **Asesoría de compra, packs y Navidad** (desde 2026-12-04): `data/rutinas.ts` tiene el orden de
  la rutina (7 pasos + extras), `pasoDeProducto()` (deduce el paso por nombre/categoría, también
  para productos nuevos) y los packs `RUTINAS` y `REGALOS`, cada paso con ids de productos en orden
  de preferencia: `lib/packs.ts` usa el primero publicado y con stock, y oculta el pack si quedan
  menos de 2 disponibles. **Los packs no tienen precio propio ni descuento**: cuestan la suma de sus
  productos (un descuento de pack lo decide Tere y habría que tocar el checkout). Si Tere borra un
  producto o cambia su id, actualizar `P` en `data/rutinas.ts`. Páginas: `/rutina-skincare-coreana`
  y `/regalos-navidad` (se apaga sola tras `NAVIDAD_FIN` en `lib/navidad.ts`: noindex, fuera del
  sitemap y sin el enlace "Regalos" del menú; para otro año, cambiar la fecha). En la tienda, cada
  tarjeta dice "Paso N de 7" y la ventana del producto y su página explican antes/después.
  Botón "Agregar el pack al carrito" = `addVarios()` de `store/cartStore.ts`. **Toda página fuera
  del inicio que venda debe montar `components/packs/CargarProductos`** con la lista completa: si
  no, el carrito usa los productos de ejemplo de `productsStore`.
  Los packs se muestran en una fila horizontal que se desliza (`components/packs/CarruselPacks.tsx`,
  pedido de Carlos: "horizontal con deslizamientos"). La portada de Navidad tiene nieve
  (`components/navidad/Nieve.tsx`) y un árbol dibujado en SVG (`ArbolNavidad.tsx`) con la tarjeta
  de despacho colgada de una rama; al bajar, las capas se mueven a distinta velocidad (CSS
  `animation-timeline`, solo donde el navegador lo soporta y sin "reducir movimiento").
  La portada de la rutina tiene un estante con los 7 productos dibujados como personajes con
  carita (`components/rutina/Botellas.tsx`: `EstanteRutina` y `Botella` suelta); en la lista de
  pasos, la línea se llena al bajar, cada número se prende al llegar a la mitad de la pantalla y
  aparece su frasco al lado. En celular el estante va arriba del título.

## Tablas de la base de datos

`settings` (key/value genérico), `products`, `servicios`, `orders`, `promo_codes`,
`ia_pedidos`, `admin_tareas`, `consejos`, `promos_web`, `reviews`, `blocked_slots`.
Todas se crean solas (`ensureXTable()`), no hace falta correr nada a mano.

## Convenciones

- Todo el texto de cara al usuario y los comentarios de código van en español.
- Los paneles de admin usan estilos inline (no CSS modules ni Tailwind), siguiendo la paleta
  rosa/crema ya establecida (`#C68A95`, `#D8A7B1`, etc.) y los mismos patrones de
  `AdminHeader`/`AdminAmbient` para que todos los paneles se vean iguales.
- Fotos subidas desde el admin se reducen de tamaño en el navegador antes de mandarlas a
  `/api/admin/upload` (patrón repetido en varios paneles: `reducirImagen()`).

## Tropiezos ya conocidos (para no repetirlos)

- **curl con tildes en Windows/Git Bash**: pasar JSON con acentos como argumento (`-d '...'`)
  los corrompe a `�`. Usar siempre un archivo + `--data-binary @archivo.json` con
  `Content-Type: ...; charset=utf-8`.
- **El despliegue en Vercel demora en propagar**: a veces 1 intento, a veces varios minutos.
  Reintentar con un parámetro random (`?x=$RANDOM`) y paciencia antes de asumir que algo falló.
- **`redirect()` en una página estática (ISR, `dynamicParams = false`) no se ve como 307/308 en
  `curl`** — Next.js lo manda como una instrucción dentro del payload de React Server
  Components, que el navegador ejecuta al cargar el JS. Para confirmar un redirect así hay que
  probar con un navegador real (Playwright), no con curl.
- Playwright está instalado en el scratchpad de la sesión de Claude Code, no en este repo.

## Dónde mirar si algo no cuadra

- Memoria de Claude (preferencias de trabajo, no hechos del proyecto):
  `C:\Users\Cato\.claude\projects\...\memory\feedback_respuestas_pedidos_tere.md`.
- Vigilante de pedidos local: `C:\Users\Cato\Desktop\Panel Escucha Pedidos\` — si `watcher.log`
  tiene líneas viejas, probablemente se cayó con un reinicio; reiniciar con
  `curl -X POST http://localhost:4747/start` (el dashboard `node server.js` debe estar corriendo).
