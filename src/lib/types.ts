// Tipos de los datos que lee el sitio. Reflejan prisma/schema.prisma.

export type CategoriaNoticia =
  | "COMUNIDAD"
  | "INVESTIGACION"
  | "EDUCACION"
  | "EVENTOS"
  | "INNOVACION";

export type TipoEvento =
  | "WORKSHOP"
  | "CHARLA"
  | "HACKATON"
  | "CONGRESO"
  | "NETWORKING"
  | "VISITA"
  | "COMPETENCIA"
  | "OTRO";

export type ModalidadEvento = "PRESENCIAL" | "VIRTUAL" | "HIBRIDO";
export type AudienciaEvento = "MIEMBROS" | "COMUNIDAD_PUCP" | "PUBLICO";

export interface Area {
  id: string;
  slug: string;
  nombre: string;
  descripcion: string | null;
}

export interface Noticia {
  id: string;
  slug: string;
  titulo: string;
  resumen: string;
  contenidoMd: string;
  categoria: CategoriaNoticia;
  autor: string;
  hashtags: string[];
  portadaUrl?: string | null;
  publicadaEn: Date | null;
}

export interface Evento {
  id: string;
  slug: string;
  titulo: string;
  descripcion: string;
  tipo: TipoEvento;
  lugar: string | null;
  modalidad: ModalidadEvento | null;
  audiencia: AudienciaEvento | null;
  inicio: Date;
  fin: Date | null;
  fechaTexto: string | null;
  imagenUrl: string | null;
  enlaceExterno: string | null;
}

export interface Convocatoria {
  id: string;
  slug: string;
  nombre: string;
  abreEn: Date;
  cierraEn: Date;
}

export const CATEGORIAS: Record<CategoriaNoticia, string> = {
  COMUNIDAD: "Comunidad",
  INVESTIGACION: "Investigación",
  EDUCACION: "Educación",
  EVENTOS: "Eventos",
  INNOVACION: "Innovación",
};

export const TIPOS_EVENTO: Record<TipoEvento, string> = {
  WORKSHOP: "Workshop",
  CHARLA: "Charla",
  HACKATON: "Hackatón",
  CONGRESO: "Congreso",
  NETWORKING: "Networking",
  VISITA: "Visita técnica",
  COMPETENCIA: "Competencia",
  OTRO: "Evento",
};

export const MODALIDADES: Record<ModalidadEvento, string> = {
  PRESENCIAL: "Presencial",
  VIRTUAL: "Virtual",
  HIBRIDO: "Híbrido",
};

export const AUDIENCIAS: Record<AudienciaEvento, string> = {
  MIEMBROS: "Exclusivo para miembros",
  COMUNIDAD_PUCP: "Comunidad PUCP",
  PUBLICO: "Público general",
};

export function esCategoria(valor: string | undefined): valor is CategoriaNoticia {
  return !!valor && valor in CATEGORIAS;
}

export type EstadoPostulacion =
  | "RECIBIDA"
  | "EN_REVISION"
  | "ENTREVISTA"
  | "ACEPTADA"
  | "DECLINADA";

export const ESTADOS_POSTULACION: Record<EstadoPostulacion, string> = {
  RECIBIDA: "Recibida",
  EN_REVISION: "En revisión",
  ENTREVISTA: "Entrevista",
  ACEPTADA: "Aceptada",
  DECLINADA: "Declinada",
};

export function esEstadoPostulacion(valor: string | undefined): valor is EstadoPostulacion {
  return !!valor && valor in ESTADOS_POSTULACION;
}

// --- Tienda ---------------------------------------------------------------

export type TipoProducto = "PRINCIPAL" | "EXTRA";
export type MetodoPago = "YAPE" | "PLIN" | "BCP" | "LEMON" | "CONTRAENTREGA";
export type EstadoPago = "PENDIENTE" | "ADELANTO_RECIBIDO" | "PAGADO" | "REEMBOLSADO";
export type EstadoPedido = "NUEVO" | "CONFIRMADO" | "EN_PREPARACION" | "ENTREGADO" | "CANCELADO";

export const METODOS_PAGO: Record<MetodoPago, string> = {
  YAPE: "Yape",
  PLIN: "Plin",
  BCP: "Transferencia BCP",
  LEMON: "Lemon",
  CONTRAENTREGA: "Contraentrega",
};

export const ESTADOS_PAGO: Record<EstadoPago, string> = {
  PENDIENTE: "Pendiente",
  ADELANTO_RECIBIDO: "Adelanto recibido",
  PAGADO: "Pagado",
  REEMBOLSADO: "Reembolsado",
};

export const ESTADOS_PEDIDO: Record<EstadoPedido, string> = {
  NUEVO: "Nuevo",
  CONFIRMADO: "Confirmado",
  EN_PREPARACION: "En preparación",
  ENTREGADO: "Entregado",
  CANCELADO: "Cancelado",
};

export interface ProductoTienda {
  id: string;
  nombre: string;
  descripcion: string;
  tipo: TipoProducto;
  precio: number;
  imagenUrl: string | null;
  requiereFoto: boolean;
  /** Unidades disponibles; null = sin límite. */
  disponible: number | null;
}

export interface CampanaTienda {
  id: string;
  slug: string;
  nombre: string;
  descripcion: string | null;
  ventaHasta: Date;
  fechaEntrega: Date | null;
  zonaEntrega: string | null;
  productos: ProductoTienda[];
}
