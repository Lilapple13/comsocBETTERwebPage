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

// Objetivos alineados con las 5 áreas actuales del capítulo. Cada objetivo
// lleva al área donde se puede lograr (slug de Area): { texto: "...", area: "slug" }.
export const OBJETIVOS: readonly { texto: string; area?: string }[] = [
  {
    texto: "Planificar y ejecutar talleres, ponencias y eventos tecnológicos de alto impacto.",
    area: "gestion",
  },
  {
    texto: "Conectar con empresas, organizaciones y aliados estratégicos en el ecosistema TIC.",
    area: "relaciones-publicas",
  },
  {
    texto: "Crear contenido visual, audiovisual y divulgación en redes sociales sobre tecnología.",
    area: "marketing",
  },
  {
    texto: "Impulsar el bienestar, la integración y el desarrollo de habilidades en la comunidad.",
    area: "recursos-humanos",
  },
  {
    texto: "Investigar y desarrollar proyectos tecnológicos en telecomunicaciones, redes, cloud y ciberseguridad.",
    area: "proyectos",
  },
];

// Reconocimientos del capítulo.
export const LOGROS = [
  { titulo: "Organización Estudiantil Verde", otorgadoPor: "DAES PUCP", anio: 2026 },
  { titulo: "Capítulo Estudiantil Ejemplar", otorgadoPor: "IEEE Perú", anio: 2025 },
] as const;

// Aliados y colaboradores. Cuando tengas los logos originales (PNG transparente o SVG),
// ponlos en public/aliados/ y agrega `logo: "/aliados/archivo.svg"`.
export const ALIADOS: readonly { nombre: string; detalle?: string; logo?: string }[] = [
  { nombre: "Municipalidad de San Miguel", logo: "/aliados/municipalidad-san-miguel.png" },
  { nombre: "MMJ Smart Electronics", logo: "/aliados/mmj-smart-electronics.png" },
  { nombre: "Comred", detalle: "Redes y telecomunicaciones", logo: "/aliados/comred.png" },
  { nombre: "HugoTech", detalle: "Bienestar y habilidades blandas", logo: "/aliados/hugotech.png" },
  { nombre: "AITEL", detalle: "Siempre Fibra", logo: "/aliados/aitel.png" },
  { nombre: "Perú Hub Digital Universitario", logo: "/aliados/peru-hub-digital.png" },
  { nombre: "STEM Futuras", detalle: "Impulsando el talento del futuro", logo: "/aliados/stem-futuras.png" },
  { nombre: "OverPwnZ", detalle: "Comunidad de ciberseguridad", logo: "/aliados/overpwnz.png" },
  { nombre: "IEEE ComSoc UPC", detalle: "Universidad Peruana de Ciencias Aplicadas", logo: "/aliados/ieee-comsoc-upc.png" },
  { nombre: "IEEE EMBS PUCP", detalle: "Engineering in Medicine and Biology Society", logo: "/aliados/ieee-embs-pucp.png" },
  { nombre: "IEEE Computer Society PUCP", logo: "/aliados/ieee-computer-society-pucp.png" },
  { nombre: "IEEE MTT-S PUCP", detalle: "Microwave Theory and Technology Society", logo: "/aliados/ieee-mtt-s-pucp.png" },
  { nombre: "IEEE Education Society", logo: "/aliados/ieee-education-society.png" },
  { nombre: "GEMRA PUCP", logo: "/aliados/gemra-pucp.png" },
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

export const FAQ = [
  {
    pregunta: "¿Tengo que estudiar Telecomunicaciones?",
    respuesta:
      "No. Somos un capítulo interdisciplinario: hay miembros de Informática, Electrónica, Mecatrónica, Gestión, Derecho, Diseño y más.",
  },
  {
    pregunta: "¿Necesito experiencia previa?",
    respuesta:
      "No. Valoramos sobre todo tus ganas de aprender; cada área te enseña sus herramientas en el camino.",
  },
  {
    pregunta: "¿Cómo puedo entrar?",
    respuesta:
      "Postulando en una convocatoria: resuelves un reto corto de tu área (1 a 1.5 h) y luego tienes una entrevista con RR.HH.",
  },
  {
    pregunta: "¿Cuánto tiempo me tomará?",
    respuesta:
      "Depende del área; como referencia, Marketing pide de 2 a 4 horas por semana. RR.HH. vela por que la carga sea manejable.",
  },
  {
    pregunta: "¿Cómo se organiza el trabajo?",
    respuesta:
      "Con reuniones quincenales por área y entregas cortas en el Google Classroom de tu área, con fechas acordadas.",
  },
  {
    pregunta: "¿Puedo cambiarme de área?",
    respuesta:
      "Sí. RR.HH. abre un formulario interno de traslado; el cambio depende de los cupos de cada área.",
  },
  {
    pregunta: "¿Recibo algún reconocimiento?",
    respuesta:
      "Sí: certificados, menciones en LinkedIn, merch de ComSoc y un certificado honorífico al cerrar tu etapa.",
  },
  {
    pregunta: "¿Puedo proponer un evento o proyecto?",
    respuesta:
      "¡Claro! En Gestión puedes organizar tu propia actividad y en Proyectos puedes proponer temas para investigar.",
  },
];

export const CIERRE = {
  titulo: "Tu próximo proyecto empieza con una postulación",
  texto:
    "Cuando se abra la siguiente convocatoria, la verás aquí y en nuestras redes.",
};
