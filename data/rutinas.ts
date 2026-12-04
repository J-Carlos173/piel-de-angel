// Asesoría de la tienda: el orden de una rutina de skincare coreana y los packs armados con
// productos reales de la tienda (por su id en la tabla `products`).
//
// Cada paso de un pack trae varias opciones en orden de preferencia: se muestra la primera que esté
// publicada y con stock (ver lib/packs.ts). Así, si un producto se agota, el pack sigue armado con
// el siguiente. Los packs no tienen precio propio: cuestan lo que suman sus productos hoy.

export type PasoId =
  | "aceite"
  | "espuma"
  | "tonico"
  | "serum"
  | "contorno"
  | "crema"
  | "protector"
  | "mascarilla"
  | "parche"
  | "set"
  | "pestanas";

export type Paso = {
  /** Número en la rutina diaria (1 a 7); los extras no llevan número. */
  numero?: number;
  nombre: string;
  cuando: string;
  porque: string;
};

/** La rutina diaria en orden. De noche va del 1 al 6; de mañana, del 2 al 7. */
export const PASOS: Record<PasoId, Paso> = {
  aceite: {
    numero: 1,
    nombre: "Limpiador en aceite o bálsamo",
    cuando: "De noche, sobre la piel seca",
    porque: "Disuelve el maquillaje, el protector solar y el exceso de grasa, que con agua no salen.",
  },
  espuma: {
    numero: 2,
    nombre: "Limpiador espumoso",
    cuando: "Mañana y noche",
    porque: "Saca los restos del primer paso, el sudor y la suciedad, sin resecar.",
  },
  tonico: {
    numero: 3,
    nombre: "Tónico",
    cuando: "Mañana y noche",
    porque: "Devuelve la hidratación después de lavar y prepara la piel para que absorba mejor el sérum.",
  },
  serum: {
    numero: 4,
    nombre: "Sérum o ampolla",
    cuando: "Mañana y noche",
    porque: "Es el tratamiento: concentra los activos para lo que quieres mejorar (manchas, poros, sensibilidad).",
  },
  contorno: {
    numero: 5,
    nombre: "Contorno de ojos",
    cuando: "Mañana y noche (si tiene retinal, solo de noche)",
    porque: "La piel de los ojos es más fina: se aplica con toquecitos, antes de la crema.",
  },
  crema: {
    numero: 6,
    nombre: "Crema hidratante",
    cuando: "Mañana y noche",
    porque: "Sella la hidratación y todo lo anterior para que no se pierda.",
  },
  protector: {
    numero: 7,
    nombre: "Protector solar",
    cuando: "Cada mañana, como último paso",
    porque: "Sin protector, las manchas vuelven y la piel envejece antes. Si estás al sol, se reaplica.",
  },
  mascarilla: {
    nombre: "Mascarilla",
    cuando: "1 a 3 veces por semana, de noche",
    porque: "Las que se enjuagan van justo después de limpiar; las de tela, después del tónico; las de noche, al final.",
  },
  parche: {
    nombre: "Parches",
    cuando: "Cuando los necesites",
    porque: "Se ponen sobre la piel limpia y seca, antes de la crema.",
  },
  set: {
    nombre: "Set de rutina",
    cuando: "Mañana y noche",
    porque: "Trae varios pasos de la rutina en tamaño pequeño, ideal para probar o para viajes.",
  },
  pestanas: {
    nombre: "Pestañas y cejas",
    cuando: "Sobre las pestañas limpias",
    porque: "Se aplica en la raíz, fuera de la rutina de la cara.",
  },
};

/** Los 7 pasos de la rutina diaria, en orden. */
export const ORDEN_RUTINA: PasoId[] = ["aceite", "espuma", "tonico", "serum", "contorno", "crema", "protector"];

/**
 * En qué paso va un producto, según su nombre y su categoría. Sirve también para los productos
 * que Tere agregue después. Lo que no es de la rutina de la cara (pestañas, cabello) no lleva paso.
 */
export function pasoDeProducto(titulo: string, categoria: string): PasoId | null {
  const t = titulo.toLowerCase();
  if (/pesta[ñn]as|cejas|capilar|cabello/.test(t)) return null;
  if (/mini set/.test(t)) return "set";
  if (/oleoso|aceite limpiador|b[aá]lsamo limpiador/.test(t)) return "aceite";
  if (/limpiador/.test(t)) return "espuma";
  if (/t[oó]nico/.test(t)) return "tonico";
  if (/contorno|parches de hidrogel/.test(t)) return "contorno";
  if (/protector solar/.test(t) || categoria === "Protección Solar") return "protector";
  if (/mascarilla/.test(t)) return "mascarilla";
  if (/parches/.test(t)) return "parche";
  if (/s[eé]rum|ampolla/.test(t) || categoria === "Serums") return "serum";
  if (/crema/.test(t) || categoria === "Cremas") return "crema";
  return null;
}

export type PasoPack = {
  paso: PasoId;
  /** Ids de productos en orden de preferencia: se usa el primero publicado y con stock. */
  opciones: string[];
  /** Texto propio para este paso dentro del pack (si no, se usa el del paso). */
  porque?: string;
};

export type Pack = {
  slug: string;
  nombre: string;
  para: string;
  evita?: string;
  pasos: PasoPack[];
};

// Ids de la tabla `products` (2026-12-04).
const P = {
  mixsoonOleoso: "a132f13b-678b-4c59-a80b-8ab5946ef963",
  heimishBalsamo: "06389362-d318-42cc-9935-3e3d6a0bc880",
  skinEspumoso: "5cde010d-214a-4bc7-b117-811b5b27a848",
  bojEspumoso: "c6ab8530-e438-430a-a208-288bb8107e81",
  bojTonico: "ce574ff3-5734-4895-ac32-91cf23953c87",
  skinTonicoTB: "24c78560-ee5a-4e7e-8a1b-9ec408483705",
  skinSerumCentella: "d7a97cfe-3e9c-49a5-9282-a282a8e33175",
  bojSerumCalmante: "3adeaf8a-2218-495b-9c47-d506526fb25c",
  bojGlow30: "9164d064-580f-40d7-ab92-eb638422db84",
  bojGlow60: "2459508b-7313-46c0-bf91-6e9a82f056b5",
  bojGlowDeep: "6e169f32-4db0-4909-8caf-8edfcebf143d",
  skinPoremizing50: "4cf88cd0-f2f6-4156-9b9b-b0c4a0505c30",
  skinPoremizing30: "b6c6f8c5-6e01-4085-99f8-43ac85e9affb",
  skinTeaTrica30: "2069fc58-08e2-4551-9a3b-47fbf4061e49",
  skinSerumTB50: "a04783e4-8227-4628-b08c-9b71c7d4d259",
  skinSerumTB100: "593414d5-715f-4ddf-bf9c-6905a23b8a34",
  anuaNiacinamida: "9c7ee57a-8afe-4096-acc3-02cea3810ce7",
  anuaPDRN: "165f8b19-6304-4fc4-bc6c-74a7c1d96708",
  axisSerum: "d4e47be8-341d-42e3-bbb3-0e23ca26258b",
  skinContorno: "17f8f97e-4563-4ec1-996c-94130377dcea",
  bojContorno: "084ca5fe-1218-4e44-aac5-b0caec854114",
  abibParches: "c1668f3a-1354-40dd-a4b9-0057f9f0d78f",
  skinCremaCentella: "8e6c2201-4490-4b71-9208-ac6f45e9fd29",
  bojGelCrema: "ff3e82d9-e0f4-4c01-8244-479d2a99af3c",
  skinGelPoremizing: "66e6532f-507b-4f6a-8c15-663639e18c20",
  skinCremaTeaTrica: "c12c65ff-d096-4f78-8e8e-19d4ab8886dd",
  skinCremaTB: "0bc3be07-43ca-4387-bbcf-296bb91db766",
  medicubeCrema: "6a3aa62f-eabc-4d53-b9e7-d4ab5149107f",
  roundlabSol: "56642b34-8540-4495-9df3-41eaa70eb6dd",
  bojReliefSun: "e7f14b9d-97c1-4aab-8b9b-8a67f12d6e07",
  bojAquaFresh: "807383ed-4bde-4bef-95c0-00ee8edcc5c1",
  tocoboCica: "662fc0ee-099a-4426-9a94-29e3e6ec03d7",
  tocoboCotton: "3ac7dc47-7332-49ef-a85b-df825f188941",
  bojMascarillaTela: "718653ba-9619-40db-8b55-1f63b124eb03",
  bojArrozMiel: "2cadfd91-a373-4f39-b7bc-aafd58e0ed19",
  skinArcilla: "b75d98df-5614-4ccd-a8f7-f13230f29cc9",
  medicubeNocturna: "82f376a1-4475-4ae4-ad9d-79c9df754dd5",
  cosrxParches: "ca4eaefd-f344-465f-b487-c8abfd988c94",
  skinMiniSet: "1b7f1e03-3c30-448d-a2a4-f8af1443e287",
  pulukToxtox: "f60498e5-6da3-478a-951d-2ae9649b8cdd",
  pulukMultiBooster: "3e167b4e-0032-4b99-b735-6fe874697066",
  pulukMascara: "563b028f-6ba4-420f-ac51-98d82352bbdd",
  maxymova: "b6abe7cc-a9ae-4004-a822-bbbf3148a4b0",
};

const SOL = [P.roundlabSol, P.bojReliefSun, P.tocoboCica, P.tocoboCotton];

/** Rutinas armadas, de la más simple a la más específica (página /rutina-skincare-coreana). */
export const RUTINAS: Pack[] = [
  {
    slug: "doble-limpieza",
    nombre: "Set de doble limpieza",
    para: "Para todas las pieles, sobre todo si usas maquillaje o protector solar.",
    evita: "Poros tapados, puntos negros y granitos por restos de maquillaje o protector que un solo limpiador no saca.",
    pasos: [
      { paso: "aceite", opciones: [P.mixsoonOleoso, P.heimishBalsamo] },
      { paso: "espuma", opciones: [P.skinEspumoso, P.bojEspumoso] },
    ],
  },
  {
    slug: "rutina-basica",
    nombre: "Rutina básica en 3 pasos",
    para: "Si recién empiezas o quieres algo simple para todos los días.",
    evita: "Piel deshidratada y manchas por sol: limpiar, hidratar y proteger es lo esencial.",
    pasos: [
      { paso: "espuma", opciones: [P.skinEspumoso, P.bojEspumoso] },
      { paso: "crema", opciones: [P.skinCremaCentella, P.bojGelCrema, P.skinGelPoremizing] },
      { paso: "protector", opciones: SOL },
    ],
  },
  {
    slug: "rutina-completa",
    nombre: "Rutina coreana completa",
    para: "Para quien quiere la rutina entera, de noche y de día.",
    evita: "Usar los productos en desorden: cada paso prepara la piel para el siguiente y así rinden más.",
    pasos: [
      { paso: "aceite", opciones: [P.mixsoonOleoso, P.heimishBalsamo] },
      { paso: "espuma", opciones: [P.skinEspumoso, P.bojEspumoso] },
      { paso: "tonico", opciones: [P.bojTonico, P.skinTonicoTB] },
      { paso: "serum", opciones: [P.skinSerumCentella, P.bojSerumCalmante, P.bojGlow30] },
      { paso: "contorno", opciones: [P.skinContorno, P.bojContorno] },
      { paso: "crema", opciones: [P.skinCremaCentella, P.bojGelCrema] },
      { paso: "protector", opciones: SOL },
    ],
  },
  {
    slug: "piel-sensible",
    nombre: "Piel sensible o con rojeces",
    para: "Para la piel que se irrita fácil, con rojeces o rosácea.",
    evita: "Ardor e irritación: todo lleva centella asiática, que calma y fortalece la barrera de la piel.",
    pasos: [
      { paso: "espuma", opciones: [P.skinEspumoso, P.bojEspumoso] },
      { paso: "serum", opciones: [P.skinSerumCentella, P.bojSerumCalmante] },
      { paso: "crema", opciones: [P.skinCremaCentella] },
      { paso: "protector", opciones: [P.tocoboCica, P.bojReliefSun, P.roundlabSol] },
    ],
  },
  {
    slug: "piel-grasa",
    nombre: "Piel grasa, poros y granitos",
    para: "Para la piel mixta o grasa, con poros marcados o granitos.",
    evita: "Brillo, poros tapados y granitos, sin resecar la piel (resecarla hace que produzca más grasa).",
    pasos: [
      { paso: "espuma", opciones: [P.bojEspumoso, P.skinEspumoso] },
      { paso: "serum", opciones: [P.skinPoremizing50, P.skinTeaTrica30, P.skinPoremizing30] },
      { paso: "crema", opciones: [P.skinGelPoremizing, P.skinCremaTeaTrica, P.bojGelCrema] },
      { paso: "protector", opciones: [P.tocoboCotton, P.bojAquaFresh, P.roundlabSol] },
      { paso: "parche", opciones: [P.cosrxParches], porque: "Sobre el granito limpio: lo protege y ayuda a que se cure más rápido." },
    ],
  },
  {
    slug: "manchas",
    nombre: "Manchas y luminosidad",
    para: "Para manchas, marcas de granitos o un tono disparejo.",
    evita: "Que las manchas vuelvan: el protector solar de cada mañana es la mitad del tratamiento.",
    pasos: [
      { paso: "espuma", opciones: [P.skinEspumoso, P.bojEspumoso] },
      { paso: "tonico", opciones: [P.skinTonicoTB, P.bojTonico] },
      { paso: "serum", opciones: [P.skinSerumTB50, P.skinSerumTB100, P.anuaNiacinamida, P.axisSerum, P.bojGlowDeep] },
      { paso: "crema", opciones: [P.skinCremaTB, P.skinCremaCentella] },
      { paso: "protector", opciones: SOL },
    ],
  },
];

/** Packs de regalo para la página /regalos-navidad. */
export const REGALOS: Pack[] = [
  {
    slug: "regalo-primera-rutina",
    nombre: "Su primera rutina coreana",
    para: "Para quien nunca ha probado skincare coreano.",
    evita: "Un set mini con doble limpieza, tónico, ampolla y crema para probar, más una mascarilla para estrenarlo.",
    pasos: [
      { paso: "set", opciones: [P.skinMiniSet] },
      { paso: "mascarilla", opciones: [P.bojMascarillaTela], porque: "Mascarilla de tela calmante, para un primer ritual de spa." },
    ],
  },
  {
    slug: "regalo-glow",
    nombre: "Glow para las fiestas",
    para: "Para quien quiere la piel luminosa.",
    evita: "Sérum de propóleo para el brillo diario y dos mascarillas para las noches antes de una fiesta.",
    pasos: [
      { paso: "serum", opciones: [P.bojGlow30, P.bojGlow60, P.bojGlowDeep] },
      { paso: "mascarilla", opciones: [P.bojArrozMiel, P.skinArcilla], porque: "Exfolia suave y deja la piel lista para brillar." },
      { paso: "mascarilla", opciones: [P.bojMascarillaTela], porque: "Mascarilla de tela para hidratar antes de salir." },
    ],
  },
  {
    slug: "regalo-noche-de-spa",
    nombre: "Noche de spa",
    para: "Para quien se merece un rato de relajo.",
    evita: "Una mascarilla para limpiar, parches para los ojos y una mascarilla de noche para despertar con la piel firme.",
    pasos: [
      { paso: "mascarilla", opciones: [P.bojArrozMiel, P.skinArcilla], porque: "Primero: limpia los poros y exfolia suave." },
      { paso: "contorno", opciones: [P.abibParches], porque: "Parches de hidrogel para desinflamar los ojos." },
      { paso: "mascarilla", opciones: [P.medicubeNocturna, P.bojMascarillaTela], porque: "Al final: se deja toda la noche." },
    ],
  },
  {
    slug: "regalo-mirada",
    nombre: "Mirada descansada",
    para: "Para quien duerme poco o tiene ojeras.",
    evita: "Contorno de ojos, parches de hidrogel y un sérum para pestañas más fuertes.",
    pasos: [
      { paso: "contorno", opciones: [P.bojContorno, P.skinContorno] },
      { paso: "contorno", opciones: [P.abibParches], porque: "Parches para los días de cansancio: hidratan y desinflaman." },
      { paso: "pestanas", opciones: [P.pulukToxtox, P.pulukMultiBooster] },
    ],
  },
  {
    slug: "regalo-pestanas",
    nombre: "Pestañas de impacto",
    para: "Para quien ama sus pestañas.",
    evita: "Un sérum que las fortalece y una máscara que las alarga sin grumos.",
    pasos: [
      { paso: "pestanas", opciones: [P.pulukMultiBooster, P.maxymova, P.pulukToxtox] },
      { paso: "pestanas", opciones: [P.pulukMascara], porque: "Máscara de pestañas que alarga y da volumen sin grumos." },
    ],
  },
  {
    slug: "regalo-firmeza",
    nombre: "Firmeza y colágeno",
    para: "Para mamá, o para quien quiere una piel más firme.",
    evita: "Sérum de ácido hialurónico y PDRN, contorno con retinal y una mascarilla de noche con colágeno.",
    pasos: [
      { paso: "serum", opciones: [P.anuaPDRN, P.bojGlowDeep] },
      { paso: "contorno", opciones: [P.bojContorno, P.skinContorno] },
      { paso: "mascarilla", opciones: [P.medicubeNocturna, P.medicubeCrema] },
    ],
  },
];

/** Presupuesto del amigo secreto en la página de Navidad. */
export const AMIGO_SECRETO_MAX = 15000;

/** El paso anterior y el siguiente en la rutina diaria, para explicar dónde va un producto. */
export function vecinosDePaso(paso: PasoId): { antes?: PasoId; despues?: PasoId } {
  const i = ORDEN_RUTINA.indexOf(paso);
  if (i < 0) return {};
  return { antes: ORDEN_RUTINA[i - 1], despues: ORDEN_RUTINA[i + 1] };
}
