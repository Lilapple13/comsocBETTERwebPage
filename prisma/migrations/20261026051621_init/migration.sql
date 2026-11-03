-- CreateEnum
CREATE TYPE "PermisoAdmin" AS ENUM ('POSTULACIONES', 'CONTENIDO', 'TIENDA');

-- CreateEnum
CREATE TYPE "EstadoPostulacion" AS ENUM ('RECIBIDA', 'EN_REVISION', 'ENTREVISTA', 'ACEPTADA', 'DECLINADA');

-- CreateEnum
CREATE TYPE "CategoriaNoticia" AS ENUM ('COMUNIDAD', 'INVESTIGACION', 'EDUCACION', 'EVENTOS', 'INNOVACION');

-- CreateEnum
CREATE TYPE "EstadoPublicacion" AS ENUM ('BORRADOR', 'PUBLICADA');

-- CreateEnum
CREATE TYPE "TipoEvento" AS ENUM ('WORKSHOP', 'CHARLA', 'HACKATON', 'CONGRESO', 'NETWORKING', 'OTRO');

-- CreateEnum
CREATE TYPE "TipoProducto" AS ENUM ('PRINCIPAL', 'EXTRA');

-- CreateEnum
CREATE TYPE "MetodoPago" AS ENUM ('YAPE', 'PLIN', 'BCP', 'LEMON', 'CONTRAENTREGA');

-- CreateEnum
CREATE TYPE "EstadoPago" AS ENUM ('PENDIENTE', 'ADELANTO_RECIBIDO', 'PAGADO', 'REEMBOLSADO');

-- CreateEnum
CREATE TYPE "EstadoPedido" AS ENUM ('NUEVO', 'CONFIRMADO', 'EN_PREPARACION', 'ENTREGADO', 'CANCELADO');

-- CreateTable
CREATE TABLE "Admin" (
    "id" TEXT NOT NULL,
    "correo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "permisos" "PermisoAdmin"[],
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Admin_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Area" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "activa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Area_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Convocatoria" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "abreEn" TIMESTAMP(3) NOT NULL,
    "cierraEn" TIMESTAMP(3) NOT NULL,
    "activa" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Convocatoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Postulacion" (
    "id" TEXT NOT NULL,
    "nombres" TEXT NOT NULL,
    "apellidoPaterno" TEXT NOT NULL,
    "apellidoMaterno" TEXT NOT NULL,
    "correo" TEXT NOT NULL,
    "telefono" TEXT,
    "universidad" TEXT NOT NULL,
    "carrera" TEXT NOT NULL,
    "ciclo" INTEGER,
    "codigoAlumno" TEXT,
    "areaId" TEXT NOT NULL,
    "convocatoriaId" TEXT NOT NULL,
    "motivacion" TEXT NOT NULL,
    "consentimiento" BOOLEAN NOT NULL,
    "estado" "EstadoPostulacion" NOT NULL DEFAULT 'RECIBIDA',
    "entrevistaEn" TIMESTAMP(3),
    "notificadoEn" TIMESTAMP(3),
    "notasInternas" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Postulacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PostulacionHistorial" (
    "id" TEXT NOT NULL,
    "postulacionId" TEXT NOT NULL,
    "estadoAnterior" "EstadoPostulacion",
    "estadoNuevo" "EstadoPostulacion" NOT NULL,
    "adminCorreo" TEXT NOT NULL,
    "nota" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PostulacionHistorial_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Noticia" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "resumen" TEXT NOT NULL,
    "contenidoMd" TEXT NOT NULL,
    "categoria" "CategoriaNoticia" NOT NULL,
    "autor" TEXT NOT NULL,
    "portadaUrl" TEXT,
    "hashtags" TEXT[],
    "estado" "EstadoPublicacion" NOT NULL DEFAULT 'BORRADOR',
    "publicadaEn" TIMESTAMP(3),
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Noticia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Evento" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "tipo" "TipoEvento" NOT NULL,
    "lugar" TEXT,
    "inicio" TIMESTAMP(3) NOT NULL,
    "fin" TIMESTAMP(3),
    "imagenUrl" TEXT,
    "enlaceExterno" TEXT,
    "estado" "EstadoPublicacion" NOT NULL DEFAULT 'BORRADOR',
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Evento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Campana" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "ventaDesde" TIMESTAMP(3) NOT NULL,
    "ventaHasta" TIMESTAMP(3) NOT NULL,
    "fechaEntrega" TIMESTAMP(3),
    "zonaEntrega" TEXT,
    "activa" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Campana_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Producto" (
    "id" TEXT NOT NULL,
    "campanaId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "tipo" "TipoProducto" NOT NULL,
    "precio" DECIMAL(10,2) NOT NULL,
    "imagenUrl" TEXT,
    "modelo3dUrl" TEXT,
    "videoUrl" TEXT,
    "stock" INTEGER,
    "requiereFoto" BOOLEAN NOT NULL DEFAULT false,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Producto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pedido" (
    "id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "campanaId" TEXT NOT NULL,
    "nombreCliente" TEXT NOT NULL,
    "correo" TEXT,
    "telefono" TEXT NOT NULL,
    "ubicacionEntrega" TEXT NOT NULL,
    "fechaEntrega" TIMESTAMP(3),
    "dedicatoria" TEXT,
    "notaDigital" TEXT,
    "metodoPago" "MetodoPago" NOT NULL,
    "estadoPago" "EstadoPago" NOT NULL DEFAULT 'PENDIENTE',
    "total" DECIMAL(10,2) NOT NULL,
    "estado" "EstadoPedido" NOT NULL DEFAULT 'NUEVO',
    "notasInternas" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Pedido_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PedidoItem" (
    "id" TEXT NOT NULL,
    "pedidoId" TEXT NOT NULL,
    "productoId" TEXT NOT NULL,
    "nombreProducto" TEXT NOT NULL,
    "precioUnitario" DECIMAL(10,2) NOT NULL,
    "cantidad" INTEGER NOT NULL,

    CONSTRAINT "PedidoItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Admin_correo_key" ON "Admin"("correo");

-- CreateIndex
CREATE UNIQUE INDEX "Area_slug_key" ON "Area"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Convocatoria_slug_key" ON "Convocatoria"("slug");

-- CreateIndex
CREATE INDEX "Postulacion_estado_idx" ON "Postulacion"("estado");

-- CreateIndex
CREATE INDEX "Postulacion_areaId_idx" ON "Postulacion"("areaId");

-- CreateIndex
CREATE INDEX "Postulacion_convocatoriaId_idx" ON "Postulacion"("convocatoriaId");

-- CreateIndex
CREATE INDEX "Postulacion_creadoEn_idx" ON "Postulacion"("creadoEn");

-- CreateIndex
CREATE INDEX "PostulacionHistorial_postulacionId_idx" ON "PostulacionHistorial"("postulacionId");

-- CreateIndex
CREATE UNIQUE INDEX "Noticia_slug_key" ON "Noticia"("slug");

-- CreateIndex
CREATE INDEX "Noticia_estado_publicadaEn_idx" ON "Noticia"("estado", "publicadaEn");

-- CreateIndex
CREATE INDEX "Noticia_categoria_idx" ON "Noticia"("categoria");

-- CreateIndex
CREATE UNIQUE INDEX "Evento_slug_key" ON "Evento"("slug");

-- CreateIndex
CREATE INDEX "Evento_estado_inicio_idx" ON "Evento"("estado", "inicio");

-- CreateIndex
CREATE UNIQUE INDEX "Campana_slug_key" ON "Campana"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Producto_campanaId_slug_key" ON "Producto"("campanaId", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "Pedido_codigo_key" ON "Pedido"("codigo");

-- CreateIndex
CREATE INDEX "Pedido_campanaId_estado_idx" ON "Pedido"("campanaId", "estado");

-- CreateIndex
CREATE INDEX "Pedido_estadoPago_idx" ON "Pedido"("estadoPago");

-- CreateIndex
CREATE INDEX "Pedido_creadoEn_idx" ON "Pedido"("creadoEn");

-- CreateIndex
CREATE INDEX "PedidoItem_pedidoId_idx" ON "PedidoItem"("pedidoId");

-- AddForeignKey
ALTER TABLE "Postulacion" ADD CONSTRAINT "Postulacion_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "Area"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Postulacion" ADD CONSTRAINT "Postulacion_convocatoriaId_fkey" FOREIGN KEY ("convocatoriaId") REFERENCES "Convocatoria"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PostulacionHistorial" ADD CONSTRAINT "PostulacionHistorial_postulacionId_fkey" FOREIGN KEY ("postulacionId") REFERENCES "Postulacion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Producto" ADD CONSTRAINT "Producto_campanaId_fkey" FOREIGN KEY ("campanaId") REFERENCES "Campana"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pedido" ADD CONSTRAINT "Pedido_campanaId_fkey" FOREIGN KEY ("campanaId") REFERENCES "Campana"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PedidoItem" ADD CONSTRAINT "PedidoItem_pedidoId_fkey" FOREIGN KEY ("pedidoId") REFERENCES "Pedido"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PedidoItem" ADD CONSTRAINT "PedidoItem_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "Producto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
