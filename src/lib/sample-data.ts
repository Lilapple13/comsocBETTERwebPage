// Datos de ejemplo. Sirven para dos cosas:
//  1. Ver el sitio sin base de datos (solo en desarrollo).
//  2. Sembrar la base con áreas y noticias de muestra (npm run db:seed).
// Reemplázalos o bórralos antes de publicar el sitio.
import type { Area, CategoriaNoticia } from "./types";

export const AREAS_EJEMPLO: (Omit<Area, "id"> & { orden: number })[] = [
  {
    slug: "investigacion",
    nombre: "[Área 1: por definir]",
    descripcion: "[Descripción del área: por definir.]",
    orden: 1,
  },
  {
    slug: "eventos-cultura",
    nombre: "[Área 2: por definir]",
    descripcion: "[Descripción del área: por definir.]",
    orden: 2,
  },
  {
    slug: "finanzas",
    nombre: "[Área 3: por definir]",
    descripcion: "[Descripción del área: por definir.]",
    orden: 3,
  },
];

interface NoticiaEjemplo {
  slug: string;
  titulo: string;
  resumen: string;
  contenidoMd: string;
  categoria: CategoriaNoticia;
  autor: string;
  hashtags: string[];
  publicadaEn: Date;
}

export const NOTICIAS_EJEMPLO: NoticiaEjemplo[] = [
  {
    slug: "ejemplo-abrimos-convocatoria",
    titulo: "Ejemplo: abrimos la convocatoria del ciclo",
    resumen:
      "Texto de ejemplo para mostrar cómo se ve una noticia de comunidad. Bórralo cuando publiques las tuyas.",
    contenidoMd: [
      "Esta es una **noticia de ejemplo**. Sirve para ver cómo se leen los títulos, los párrafos y las citas dentro del sitio.",
      "> Aquí iría una cita o la idea principal de la noticia.",
      "Las noticias se escriben en Markdown: puedes usar **negritas**, *cursivas*, listas y enlaces.",
      "- Primer punto de ejemplo\n- Segundo punto de ejemplo",
      "Cuando el panel de administración esté listo, podrás publicar y editar noticias sin tocar el código.",
    ].join("\n\n"),
    categoria: "COMUNIDAD",
    autor: "Equipo del capítulo",
    hashtags: ["ejemplo"],
    publicadaEn: new Date("2026-09-15T15:00:00Z"),
  },
  {
    slug: "ejemplo-congreso-de-computacion",
    titulo: "Ejemplo: convocatoria para un congreso de computación",
    resumen:
      "Otra noticia de muestra, esta vez de investigación, para probar los filtros por categoría.",
    contenidoMd: [
      "Esta noticia de ejemplo pertenece a la categoría **Investigación**.",
      "Sirve para comprobar que el filtro de la página de noticias funciona y que cada categoría se ve distinta en la lista.",
      "Cámbiala por una noticia real cuando la tengas.",
    ].join("\n\n"),
    categoria: "INVESTIGACION",
    autor: "Área de Investigación",
    hashtags: ["ejemplo", "investigacion"],
    publicadaEn: new Date("2026-08-20T15:00:00Z"),
  },
  {
    slug: "ejemplo-programa-de-mentorias",
    titulo: "Ejemplo: programa de mentorías del ciclo",
    resumen:
      "Una noticia de muestra sobre formación, con la fecha más antigua de las tres.",
    contenidoMd: [
      "Aquí iría la descripción del programa de mentorías: a quién va dirigido, cuánto dura y cómo participar.",
      "Los datos reales los define el equipo del capítulo.",
    ].join("\n\n"),
    categoria: "EDUCACION",
    autor: "Equipo del capítulo",
    hashtags: ["ejemplo", "mentorias"],
    publicadaEn: new Date("2026-07-10T15:00:00Z"),
  },
];

// Solo para el modo sin base de datos: un evento próximo y uno pasado.
// Eventos reales de ComSoc PUCP (2026). Alimentan la agenda en modo de ejemplo y
// `npm run db:seed`. Las imágenes de public/eventos son provisionales: cámbialas
// por las originales en buena resolución. Hora 00:00 de Lima = "sin hora".
const lima = (fecha: string) => new Date(`${fecha}-05:00`);

export const EVENTOS_COMSOC = [
  {
    slug: "warmi-nawpaq",
    titulo: "Warmi Ñawpaq",
    descripcion:
      "En conmemoración del Día Internacional de la Mujer, realizamos Warmi Ñawpaq, una ponencia dedicada a reconocer la participación, los desafíos y el aporte de las mujeres en las áreas STEM. Este espacio permitió compartir experiencias e inspirar a más jóvenes a desarrollarse en la ciencia, la tecnología, la ingeniería y las matemáticas.",
    tipo: "CHARLA" as const,
    lugar: null,
    modalidad: null,
    audiencia: null,
    inicio: lima("2026-03-28T00:00:00"),
    fin: null,
    fechaTexto: null,
    imagenUrl: "/eventos/warmi-nawpaq.webp",
    enlaceExterno: null,
  },
  {
    slug: "visita-tecnica-radio-observatorio-jicamarca",
    titulo: "Visita técnica al Radio Observatorio de Jicamarca",
    descripcion:
      "¿Quieres ver infraestructura de radiofrecuencia real a gran escala? IEEE MTT-S y ComSoc PUCP te invitan a conocer uno de los centros de investigación más importantes del país.",
    tipo: "VISITA" as const,
    lugar: null,
    modalidad: "PRESENCIAL" as const,
    audiencia: "MIEMBROS" as const,
    inicio: lima("2026-04-28T09:00:00"),
    fin: lima("2026-04-28T12:00:00"),
    fechaTexto: null,
    imagenUrl: "/eventos/visita-jicamarca.webp",
    enlaceExterno: null,
  },
  {
    slug: "charla-informativa-peru-hub-digital",
    titulo: "Charla informativa PERU HUB DIGITAL",
    descripcion:
      "¡Entérate cómo ganar más de S/ 20,000 en premios y acceder a la bolsa de trabajo del Perú Hub Digital! Ven a nuestra charla informativa y asegura tu entrada gratuita.",
    tipo: "CHARLA" as const,
    lugar: null,
    modalidad: "PRESENCIAL" as const,
    audiencia: "COMUNIDAD_PUCP" as const,
    inicio: lima("2026-04-30T00:00:00"),
    fin: null,
    fechaTexto: null,
    imagenUrl: "/eventos/peru-hub-digital.webp",
    enlaceExterno: null,
  },
  {
    slug: "teleweek-semana-de-ponencias",
    titulo: "Semana de ponencias TeleWeek",
    descripcion:
      "¡Llega la TeleWeek! El evento referente de telecomunicaciones en Latinoamérica con expertos internacionales y ponencias híbridas. ¡Conéctate con toda la red ComSoc y potencia tus conocimientos al máximo!",
    tipo: "CONGRESO" as const,
    lugar: null,
    modalidad: "HIBRIDO" as const,
    audiencia: "PUBLICO" as const,
    inicio: lima("2026-05-04T00:00:00"),
    fin: lima("2026-05-09T00:00:00"),
    fechaTexto: null,
    imagenUrl: "/eventos/teleweek.webp",
    enlaceExterno: null,
  },
  {
    slug: "feria-de-agrupaciones-ieee-convocatoria-comsoc",
    titulo: "Feria de agrupaciones IEEE y convocatoria ComSoc",
    descripcion:
      "¡Descubre más de ComSoc PUCP! Ven a la Feria IEEE, conoce nuestros proyectos y únete a nuestra convocatoria. ¡Potencia tu futuro ahora!",
    tipo: "NETWORKING" as const,
    lugar: null,
    modalidad: "PRESENCIAL" as const,
    audiencia: "COMUNIDAD_PUCP" as const,
    inicio: lima("2026-05-01T00:00:00"),
    fin: null,
    fechaTexto: "Mayo",
    imagenUrl: "/eventos/feria-ieee.webp",
    enlaceExterno: null,
  },
  {
    slug: "ctf-the-esphere-origins-overpwnz",
    titulo: "CTF The Esphere Origins con OverPwnz",
    descripcion:
      "¡Iníciate en el hacking competitivo! Participa en el CTF Esphere Origins junto a OverPwnz y pon a prueba tus habilidades de ciberseguridad.",
    tipo: "COMPETENCIA" as const,
    lugar: null,
    modalidad: "HIBRIDO" as const,
    audiencia: "PUBLICO" as const,
    inicio: lima("2026-06-01T00:00:00"),
    fin: null,
    fechaTexto: "Junio",
    imagenUrl: "/eventos/ctf-esphere.webp",
    enlaceExterno: null,
  },
  {
    slug: "workshop-ninas-en-las-tics-stem-futuras",
    titulo: "Workshop Niñas en las TICs con STEM Futuras",
    descripcion:
      "¡Incentiva el talento tecnológico desde niñas! Taller presencial de TICs y STEM para inspirar a la próxima generación de mujeres líderes.",
    tipo: "WORKSHOP" as const,
    lugar: null,
    modalidad: "PRESENCIAL" as const,
    audiencia: "PUBLICO" as const,
    inicio: lima("2026-06-02T00:00:00"),
    fin: null,
    fechaTexto: "Junio",
    imagenUrl: "/eventos/ninas-tics.webp",
    enlaceExterno: null,
  },
  {
    slug: "la-carga-invisible",
    titulo: "La carga invisible",
    descripcion:
      "En colaboración con HugoTech, realizamos el taller La carga invisible, un espacio de reflexión sobre la presión universitaria, el estrés, la ansiedad y el agotamiento silencioso. Mediante dinámicas participativas, los asistentes aprendieron a reconocer sus emociones y fortalecieron habilidades de comunicación, escucha sin juicios y trabajo en equipo.",
    tipo: "WORKSHOP" as const,
    lugar: null,
    modalidad: null,
    audiencia: null,
    inicio: lima("2026-07-02T00:00:00"),
    fin: null,
    fechaTexto: null,
    imagenUrl: "/eventos/la-carga-invisible.webp",
    enlaceExterno: null,
  },
  {
    slug: "dragon-sphere-origins",
    titulo: "Dragon Sphere: Origins",
    descripcion:
      "En Dragon Sphere: Origins, los participantes ingresaron al mundo de la ciberseguridad mediante ponencias, talleres y una emocionante competencia CTF. Aprendieron conceptos esenciales, resolvieron desafíos y pusieron a prueba sus habilidades técnicas mientras capturaban las \"spheres\". ¡Una experiencia donde aprender, competir y conectar fueron parte de la misión!",
    tipo: "COMPETENCIA" as const,
    lugar: null,
    modalidad: null,
    audiencia: null,
    inicio: lima("2026-07-24T00:00:00"),
    fin: lima("2026-07-25T00:00:00"),
    fechaTexto: null,
    imagenUrl: "/eventos/dragon-sphere.webp",
    enlaceExterno: null,
  },
];

export function eventosEjemplo() {
  return EVENTOS_COMSOC.map((e, i) => ({ id: `comsoc-evento-${i}`, ...e }));
}
