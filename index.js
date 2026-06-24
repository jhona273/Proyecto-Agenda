// Backend de la agenda: recibe peticiones desde el frontend
// y usa Prisma para guardar y leer contactos en la base de datos.
const express = require("express");
const cors = require("cors");
require("dotenv/config"); // carga DATABASE_URL desde .env
const { PrismaClient } = require("@prisma/client");

const app = express();
app.use(cors({ origin: "http://localhost:5173" })); // permite llamadas del frontend en localhost:5173
app.use(express.json()); // permite leer JSON en el body de las peticiones

console.log('DEBUG: DATABASE_URL=', process.env.DATABASE_URL);
let prisma;
try {
  prisma = new PrismaClient();
} catch (err) {
  console.error('PrismaClient initialization error:', err);
  process.exit(1);
}

/**
 * Ruta GET /contactos
 * Lee los contactos desde la base de datos y devuelve el listado en JSON.
 * El frontend llama esta ruta para mostrar los contactos en pantalla.
 */
app.get("/contactos", async (req, res) => {
  const { search, sort } = req.query;

  const where = search
    ? {
        OR: [
          { nombre: { contains: search, mode: "insensitive" } },
          { telefono: { contains: search, mode: "insensitive" } },
          { correo: { contains: search, mode: "insensitive" } },
        ],
      }
    : undefined;

  const contactos = await prisma.contacto.findMany({
    where,
    orderBy: { nombre: sort === "desc" ? "desc" : "asc" },
  });

  res.json(contactos);
});

/**
 * Ruta POST /contactos
 * Recibe un contacto en formato JSON desde el frontend
 * y lo guarda en la base de datos.
 */
app.post("/contactos", async (req, res) => {
  const { nombre, telefono, correo, etiqueta, empresa } = req.body;

  const contactoCreado = await prisma.contacto.create({
    data: { nombre, telefono, correo, etiqueta, empresa },
  });

  res.status(201).json(contactoCreado);
});

/**
 * Ruta DELETE /contactos/:id
 * Recibe el id del contacto desde el frontend y lo elimina de la DB.
 */
app.delete("/contactos/:id", async (req, res) => {
  const id = Number(req.params.id);

  await prisma.contacto.delete({ where: { id } });
  res.json({ deleted: true });
});

const PORT = 3002;
app.listen(PORT, () => {
  console.log(`Backend ejecutando en http://localhost:${PORT}`);
});