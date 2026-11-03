// Siembra la base con las áreas y unas noticias de ejemplo.
// Se puede ejecutar varias veces: no pisa lo que ya exista.
//   npm run db:seed
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  AREAS_EJEMPLO,
  EVENTOS_COMSOC,
  NOTICIAS_EJEMPLO,
} from "../src/lib/sample-data";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("Falta DATABASE_URL en el archivo .env");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  for (const area of AREAS_EJEMPLO) {
    await prisma.area.upsert({
      where: { slug: area.slug },
      update: {},
      create: {
        slug: area.slug,
        nombre: area.nombre,
        descripcion: area.descripcion,
        orden: area.orden,
      },
    });
  }

  for (const noticia of NOTICIAS_EJEMPLO) {
    await prisma.noticia.upsert({
      where: { slug: noticia.slug },
      update: {},
      create: { ...noticia, estado: "PUBLICADA" },
    });
  }

  // Eventos reales de ComSoc (publicados). No pisa los que ya existan.
  for (const evento of EVENTOS_COMSOC) {
    await prisma.evento.upsert({
      where: { slug: evento.slug },
      update: {},
      create: { ...evento, estado: "PUBLICADA" },
    });
  }

  // Solo con: npm run db:seed -- --convocatoria-prueba
  // Crea (o renueva) una convocatoria abierta por 30 días para probar el formulario.
  if (process.argv.includes("--convocatoria-prueba")) {
    const dia = 24 * 60 * 60 * 1000;
    const fechas = {
      abreEn: new Date(Date.now() - dia),
      cierraEn: new Date(Date.now() + 30 * dia),
      activa: true,
    };
    await prisma.convocatoria.upsert({
      where: { slug: "prueba" },
      update: fechas,
      create: { slug: "prueba", nombre: "Convocatoria de prueba", ...fechas },
    });
    console.log("Convocatoria de prueba abierta por 30 días.");
  }

  // Solo con: npm run db:seed -- --tienda-prueba
  // Crea (o renueva) una campaña de prueba en venta con tres productos.
  if (process.argv.includes("--tienda-prueba")) {
    const dia = 24 * 60 * 60 * 1000;
    const fechas = {
      ventaDesde: new Date(Date.now() - dia),
      ventaHasta: new Date(Date.now() + 20 * dia),
      fechaEntrega: new Date(Date.now() + 25 * dia),
      activa: true,
    };
    const campana = await prisma.campana.upsert({
      where: { slug: "campana-prueba" },
      update: fechas,
      create: {
        slug: "campana-prueba",
        nombre: "Campaña de prueba",
        descripcion: "Productos de ejemplo para probar la tienda.",
        zonaEntrega: "Campus PUCP",
        ...fechas,
      },
    });
    const productos = [
      { slug: "ramo-clasico", nombre: "Ramo clásico", descripcion: "Ramo de ejemplo.", tipo: "PRINCIPAL" as const, precio: 25, stock: 5, orden: 1, requiereFoto: false },
      { slug: "ramo-especial", nombre: "Ramo especial", descripcion: "Ramo a pedido, según tu foto de referencia.", tipo: "PRINCIPAL" as const, precio: 45, stock: null, orden: 2, requiereFoto: true },
      { slug: "tarjeta-digital", nombre: "Tarjeta digital", descripcion: "Mensaje animado para acompañar el pedido.", tipo: "EXTRA" as const, precio: 5, stock: null, orden: 3, requiereFoto: false },
    ];
    for (const p of productos) {
      await prisma.producto.upsert({
        where: { campanaId_slug: { campanaId: campana.id, slug: p.slug } },
        update: {},
        create: { campanaId: campana.id, ...p },
      });
    }
    console.log("Campaña de prueba en venta por 20 días, con 3 productos.");
  }

  console.log(
    `Listo: ${AREAS_EJEMPLO.length} áreas, ${NOTICIAS_EJEMPLO.length} noticias de ejemplo y ${EVENTOS_COMSOC.length} eventos.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
