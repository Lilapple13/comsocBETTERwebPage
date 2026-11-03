// Textos de la página de inicio de IEEE ComSoc PUCP. Lo que está entre
// corchetes es un marcador pendiente de definir.

export const HERO = {
  lema: "Donde el talento se conecta",
  titulo: "Impulsando el futuro de la tecnología",
  texto:
    "Somos la comunidad que conecta el talento estudiantil con la industria tecnológica. Mediante talleres, competencias y conferencias de alto impacto, inspiramos y difundimos el conocimiento técnico necesario para liderar la evolución digital.",
};

// Cifras que muestra la portada. Confirma que siguen vigentes antes de publicar.
export const STATS = [
  { valor: "+70", etiqueta: "miembros" },
  { valor: "+20", etiqueta: "eventos" },
  { valor: "+1K", etiqueta: "seguidores" },
] as const;

export const QUE_HACEMOS = {
  titulo: "Aprender, competir y conectar",
  items: [
    {
      nombre: "Conferencias y ponencias",
      texto:
        "Espacios con especialistas y referentes, como Warmi Ñawpaq por el Día Internacional de la Mujer o la TeleWeek.",
    },
    {
      nombre: "Talleres",
      texto:
        "Dinámicas prácticas para aprender haciendo, desde ciberseguridad hasta comunicación y trabajo en equipo.",
    },
    {
      nombre: "Competencias",
      texto:
        "Retos técnicos como los CTF de ciberseguridad, donde se ponen a prueba las habilidades.",
    },
    {
      nombre: "Visitas técnicas",
      texto:
        "Salidas para conocer infraestructura real, como el Radio Observatorio de Jicamarca.",
    },
  ],
};

// Pendiente de definir junto con las áreas. Mientras esté vacío, la sección
// "¿Qué quieres lograr?" no se muestra. Cada objetivo lleva al área donde se
// puede lograr (slug de Area): { texto: "...", area: "slug" }.
export const OBJETIVOS: readonly { texto: string; area?: string }[] = [];

// Reconocimientos del capítulo.
export const LOGROS = [
  { titulo: "Organización Estudiantil Verde", otorgadoPor: "DAES PUCP", anio: 2026 },
  { titulo: "Capítulo Estudiantil Ejemplar", otorgadoPor: "IEEE Perú", anio: 2025 },
] as const;

// Aliados. Cuando tengas los logos originales (PNG transparente o SVG),
// ponlos en public/aliados/ y agrega `logo: "/aliados/archivo.svg"`.
export const ALIADOS: readonly { nombre: string; detalle?: string; logo?: string }[] = [
  { nombre: "Municipalidad de San Miguel" },
  { nombre: "MMJ Smart Electronics" },
  { nombre: "STEM Futuras", detalle: "Impulsando el talento del futuro" },
  { nombre: "Comred", detalle: "Redes y telecomunicaciones" },
  { nombre: "IEEE ComSoc UPC", detalle: "Universidad Peruana de Ciencias Aplicadas" },
  { nombre: "IEEE EMBS PUCP", detalle: "Engineering in Medicine and Biology Society" },
  { nombre: "IEEE Education Society UPC", detalle: "Universidad Peruana de Ciencias Aplicadas" },
  { nombre: "IEEE Computer Society PUCP" },
  { nombre: "GEMRA" },
];

export const PROCESO = {
  titulo: "Cómo postular",
  pasos: [
    {
      nombre: "Elige un área",
      texto: "Lee qué hace cada una y escoge la que más te interesa.",
    },
    {
      nombre: "Completa el formulario",
      texto: "Son tres pasos: tus datos, tus estudios y por qué quieres unirte.",
    },
    {
      nombre: "Haz la entrevista",
      texto:
        "Si tu postulación avanza, te escribimos a tu correo para coordinar una entrevista.",
    },
  ],
};

// Pendiente de definir. Reemplaza estos marcadores por las preguntas reales.
export const FAQ = [
  {
    pregunta: "[Pregunta frecuente 1: por definir]",
    respuesta: "[Respuesta: por definir.]",
  },
  {
    pregunta: "[Pregunta frecuente 2: por definir]",
    respuesta: "[Respuesta: por definir.]",
  },
];

export const CIERRE = {
  titulo: "Tu próximo proyecto empieza con una postulación",
  texto:
    "Cuando se abra la siguiente convocatoria, la verás aquí y en nuestras redes.",
};
