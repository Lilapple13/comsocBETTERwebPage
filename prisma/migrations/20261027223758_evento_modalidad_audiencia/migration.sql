-- CreateEnum
CREATE TYPE "ModalidadEvento" AS ENUM ('PRESENCIAL', 'VIRTUAL', 'HIBRIDO');

-- CreateEnum
CREATE TYPE "AudienciaEvento" AS ENUM ('MIEMBROS', 'COMUNIDAD_PUCP', 'PUBLICO');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "TipoEvento" ADD VALUE 'VISITA';
ALTER TYPE "TipoEvento" ADD VALUE 'COMPETENCIA';

-- AlterTable
ALTER TABLE "Evento" ADD COLUMN     "audiencia" "AudienciaEvento",
ADD COLUMN     "fechaTexto" TEXT,
ADD COLUMN     "modalidad" "ModalidadEvento";
