import express from "express";
import { readFile, writeFile } from "node:fs/promises";
import cors from "cors";
import bodyParser from "body-parser";
import path from "path";
import { fileURLToPath } from "url";

const app = express();

// --- Configuración base ---
app.use(cors());
app.use(bodyParser.json());

// Para servir el index.html
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ruta raíz → devuelve index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// --- Función para leer el repertorio ---
const getCanciones = async () => {
  try {
    const data = await readFile("repertorio.json", "utf-8");
    return JSON.parse(data);
  } catch (error) {
    return []; // Si no existe el archivo o está vacío
  }
};

// --- RUTA GET /canciones ---
app.get("/canciones", async (req, res) => {
  const canciones = await getCanciones();
  res.json(canciones);
});

// --- RUTA POST /canciones ---
app.post("/canciones", async (req, res) => {
  const { id, titulo, artista, tono } = req.body;
  if (!titulo || !artista || !tono) {
    return res.status(400).json({ error: "Faltan datos" });
  }

  const canciones = await getCanciones();
  canciones.push({ id, titulo, artista, tono });
  await writeFile("repertorio.json", JSON.stringify(canciones, null, 2));

  res.status(201).json({ message: "Canción agregada" });
});

// --- RUTA PUT /canciones/:id ---
app.put("/canciones/:id", async (req, res) => {
  const { id } = req.params;
  const { titulo, artista, tono } = req.body;

  let canciones = await getCanciones();
  const index = canciones.findIndex((c) => c.id == id);

  if (index === -1) {
    return res.status(404).json({ error: "Canción no encontrada" });
  }

  canciones[index] = { ...canciones[index], titulo, artista, tono };
  await writeFile("repertorio.json", JSON.stringify(canciones, null, 2));

  res.json({ message: "Canción modificada" });
});

// --- RUTA DELETE /canciones/:id ---
app.delete("/canciones/:id", async (req, res) => {
  const { id } = req.params;
  let canciones = await getCanciones();
  const nuevas = canciones.filter((c) => c.id != id);

  if (nuevas.length === canciones.length) {
    return res.status(404).json({ error: "Canción no encontrada" });
  }

  await writeFile("repertorio.json", JSON.stringify(nuevas, null, 2));
  res.json({ message: "Canción eliminada" });
});

// --- Servidor en puerto 5000 ---
app.listen(5000, () => {
  console.log("Servidor Mi Repertorio escuchando en http://localhost:5000");
});