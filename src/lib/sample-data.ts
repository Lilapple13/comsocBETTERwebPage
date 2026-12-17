// Datos de ejemplo. Sirven para dos cosas:
//  1. Ver el sitio sin base de datos (solo en desarrollo).
//  2. Sembrar la base con áreas y noticias de muestra (npm run db:seed).
// Reemplázalos o bórralos antes de publicar el sitio.
import type { Area, CategoriaNoticia } from "./types";

export const AREAS_EJEMPLO: (Omit<Area, "id"> & { orden: number })[] = [
  {
    slug: "gestion",
    nombre: "Gestión",
    descripcion:
      "Planificación y seguimiento de eventos, podcasts y talleres, como el Conversatorio Internacional de Telecomunicaciones, Medicom y los talleres AWS.",
    orden: 1,
  },
  {
    slug: "relaciones-publicas",
    nombre: "Relaciones Públicas",
    descripcion:
      "Alianzas, vínculos con empresas y representación institucional junto a más de 14 organizaciones colaboradoras.",
    orden: 2,
  },
  {
    slug: "marketing",
    nombre: "Marketing",
    descripcion:
      "Redes sociales y contenido visual y audiovisual: VodCast Conecta ComSoc, TikToks, Reels y piezas visuales para Instagram, YouTube y WhatsApp.",
    orden: 3,
  },
  {
    slug: "recursos-humanos",
    nombre: "Recursos Humanos",
    descripcion:
      "Bienestar, integración y gestión del talento mediante integraciones, convocatorias y talleres de habilidades blandas.",
    orden: 4,
  },
  {
    slug: "proyectos",
    nombre: "Proyectos",
    descripcion:
      "Investigación, divulgación y proyectos tecnológicos en curso (Radio FM, Cloud, Antena Helicoidal, SOC), además de la revista CONNECTIVE y boletines.",
    orden: 5,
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
    titulo: "Warmi Ñawpaq 2026: Mujer Adelante",
    descripcion:
      "En conmemoración del Día Internacional de la Mujer, realizamos Warmi Ñawpaq, una jornada híbrida con 8 ponentes dedicada a reconocer la participación, los desafíos y el aporte de las mujeres en las áreas STEM.",
    tipo: "CHARLA" as const,
    lugar: "Campus PUCP y virtual",
    modalidad: "HIBRIDO" as const,
    audiencia: "PUBLICO" as const,
    inicio: lima("2026-03-20T00:00:00"),
    fin: lima("2026-03-28T00:00:00"),
    fechaTexto: "20–28 mar. 2026",
    imagenUrl: "/eventos/warmi-nawpaq.webp",
    enlaceExterno: null,
  },
  {
    slug: "axis-2026-smart-city-hub",
    titulo: "AXIS 2026: The Smart City Hub",
    descripcion:
      "Encuentro sobre ciudades inteligentes realizado en el Campus PUCP junto a GEMRA PUCP, MMJ Smart Electronics, Municipalidad de San Miguel, Comred y LabXR PUCP.",
    tipo: "CONGRESO" as const,
    lugar: "Campus PUCP",
    modalidad: "PRESENCIAL" as const,
    audiencia: "PUBLICO" as const,
    inicio: lima("2026-04-13T00:00:00"),
    fin: null,
    fechaTexto: "13 abr. 2026",
    imagenUrl: null,
    enlaceExterno: null,
  },
  {
    slug: "visita-tecnica-radio-observatorio-jicamarca",
    titulo: "Visita técnica al Radio Observatorio de Jicamarca",
    descripcion:
      "¿Quieres ver infraestructura de radiofrecuencia real a gran escala? IEEE MTT-S y ComSoc PUCP te invitan a conocer uno de los centros de investigación más importantes del país.",
    tipo: "VISITA" as const,
    lugar: "Radio Observatorio de Jicamarca",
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
    titulo: "Charla informativa Perú Hub Digital",
    descripcion:
      "Charla informativa con 82 inscritos sobre oportunidades, premios y la bolsa de trabajo de Perú Hub Digital Universitario.",
    tipo: "CHARLA" as const,
    lugar: "Campus PUCP",
    modalidad: "PRESENCIAL" as const,
    audiencia: "COMUNIDAD_PUCP" as const,
    inicio: lima("2026-04-30T00:00:00"),
    fin: null,
    fechaTexto: "Abril 2026",
    imagenUrl: "/eventos/peru-hub-digital.webp",
    enlaceExterno: null,
  },
  {
    slug: "teleweek-semana-de-ponencias",
    titulo: "Tele Week 2026",
    descripcion:
      "Semana de ponencias sobre telecomunicaciones con expertos internacionales y sesiones híbridas para conectar con toda la red ComSoc.",
    tipo: "CONGRESO" as const,
    lugar: "Campus PUCP y virtual",
    modalidad: "HIBRIDO" as const,
    audiencia: "PUBLICO" as const,
    inicio: lima("2026-05-04T00:00:00"),
    fin: lima("2026-05-09T00:00:00"),
    fechaTexto: "4–9 may. 2026",
    imagenUrl: "/eventos/teleweek.webp",
    enlaceExterno: null,
  },
  {
    slug: "talleres-aws-cloud-networking",
    titulo: "Talleres AWS: Cloud y Networking",
    descripcion:
      "Sesiones prácticas virtuales sobre infraestructura en la nube y networking en AWS dictadas junto a Cristhian Becerra.",
    tipo: "WORKSHOP" as const,
    lugar: "Virtual",
    modalidad: "VIRTUAL" as const,
    audiencia: "PUBLICO" as const,
    inicio: lima("2026-06-30T00:00:00"),
    fin: lima("2026-07-02T00:00:00"),
    fechaTexto: "30 jun. y 2 jul. 2026",
    imagenUrl: null,
    enlaceExterno: null,
  },
  {
    slug: "la-carga-invisible",
    titulo: "Taller «La carga invisible»",
    descripcion:
      "En colaboración con HugoTech (Hugo Casanova), realizamos un espacio de reflexión sobre la presión universitaria, el estrés y el trabajo en equipo mediante dinámicas participativas.",
    tipo: "WORKSHOP" as const,
    lugar: "Aula Z-216, Campus PUCP",
    modalidad: "PRESENCIAL" as const,
    audiencia: "COMUNIDAD_PUCP" as const,
    inicio: lima("2026-07-02T00:00:00"),
    fin: null,
    fechaTexto: "2 jul. 2026",
    imagenUrl: "/eventos/la-carga-invisible.webp",
    enlaceExterno: null,
  },
  {
    slug: "dragon-sphere-origins",
    titulo: "Dragon Sphere Origins: Cyber Challenge",
    descripcion:
      "Competencia CTF y ponencias de ciberseguridad con 132 inscritos, coorganizada junto a IEEE ComSoc UPC y OverPwnZ.",
    tipo: "COMPETENCIA" as const,
    lugar: "Campus PUCP y virtual",
    modalidad: "HIBRIDO" as const,
    audiencia: "PUBLICO" as const,
    inicio: lima("2026-07-24T00:00:00"),
    fin: lima("2026-07-25T00:00:00"),
    fechaTexto: "24–25 jul. 2026",
    imagenUrl: "/eventos/dragon-sphere.webp",
    enlaceExterno: null,
  },
  {
    slug: "bootcamp-de-redes",
    titulo: "Bootcamp de Redes",
    descripcion:
      "Programa intensivo híbrido de fundamentos y práctica en redes con 16 participantes inscritos.",
    tipo: "WORKSHOP" as const,
    lugar: "Campus PUCP y virtual",
    modalidad: "HIBRIDO" as const,
    audiencia: "PUBLICO" as const,
    inicio: lima("2026-08-04T00:00:00"),
    fin: lima("2026-08-14T00:00:00"),
    fechaTexto: "4–14 ago. 2026",
    imagenUrl: null,
    enlaceExterno: null,
  },
  {
    slug: "medicom-2026",
    titulo: "Medicom 2026",
    descripcion:
      "Evento interdisciplinario sobre tecnología aplicada a la salud coorganizado con IEEE EMBS PUCP.",
    tipo: "CONGRESO" as const,
    lugar: "Campus PUCP",
    modalidad: "PRESENCIAL" as const,
    audiencia: "PUBLICO" as const,
    inicio: lima("2026-09-12T00:00:00"),
    fin: null,
    fechaTexto: "12 set. 2026",
    imagenUrl: null,
    enlaceExterno: null,
  },
  {
    slug: "conversatorio-internacional-telecomunicaciones",
    titulo: "Conversatorio Internacional de Telecomunicaciones",
    descripcion:
      "Espacio virtual de diálogo y tendencias en telecomunicaciones con 6 ponentes de Perú y Chile.",
    tipo: "CHARLA" as const,
    lugar: "Virtual",
    modalidad: "VIRTUAL" as const,
    audiencia: "PUBLICO" as const,
    inicio: lima("2026-09-23T00:00:00"),
    fin: lima("2026-09-25T00:00:00"),
    fechaTexto: "23–25 set. 2026",
    imagenUrl: null,
    enlaceExterno: null,
  },
  {
    slug: "feria-de-agrupaciones-ieee-convocatoria-comsoc",
    titulo: "Feria de Agrupaciones PUCP",
    descripcion:
      "¡Descubre más de ComSoc PUCP! Ven a nuestro stand en la CIA Sala UNO, conoce nuestros proyectos y únete a nuestra convocatoria.",
    tipo: "NETWORKING" as const,
    lugar: "CIA Sala UNO, Campus PUCP",
    modalidad: "PRESENCIAL" as const,
    audiencia: "COMUNIDAD_PUCP" as const,
    inicio: lima("2026-09-24T09:30:00"),
    fin: lima("2026-09-24T16:00:00"),
    fechaTexto: "24 set. 2026",
    imagenUrl: "/eventos/feria-ieee.webp",
    enlaceExterno: null,
  },
  {
    slug: "charla-peu-osiptel",
    titulo: "Charla PEU de OSIPTEL",
    descripcion:
      "Charla presencial sobre el Programa de Extensión Universitaria de OSIPTEL con 32 asistentes inscritos.",
    tipo: "CHARLA" as const,
    lugar: "Campus PUCP",
    modalidad: "PRESENCIAL" as const,
    audiencia: "COMUNIDAD_PUCP" as const,
    inicio: lima("2026-10-15T00:00:00"),
    fin: null,
    fechaTexto: "Octubre 2026",
    imagenUrl: null,
    enlaceExterno: null,
  },
];

export function eventosEjemplo() {
  return EVENTOS_COMSOC.map((e, i) => ({ id: `comsoc-evento-${i}`, ...e }));
}
