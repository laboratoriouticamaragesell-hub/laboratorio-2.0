// backend/index.js
const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const fileUpload = require("express-fileupload");
const cors = require("cors");
const xlsx = require("xlsx");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(fileUpload());

// ====== Conexión a MongoDB ======
mongoose
  .connect("mongodb://127.0.0.1:27017/inventario-tests", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ Conectado a MongoDB"))
  .catch((err) => console.error("❌ Error al conectar a MongoDB:", err));

// ====== Schemas ======
const testSchema = new mongoose.Schema({
  nombre: String,
  descripcion: String,
  siglas: String,
  link: String,
});

const solicitudSchema = new mongoose.Schema({
  test: String,
  docente: String,
  fecha: { type: Date, default: Date.now },
});

const Test = mongoose.model("Test", testSchema);
const Solicitud = mongoose.model("Solicitud", solicitudSchema);

// ====== Rutas API ======

// Obtener todos los tests
app.get("/tests", async (req, res) => {
  try {
    const tests = await Test.find();
    res.json(tests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Subir Excel y guardar tests
app.post("/upload", async (req, res) => {
  if (!req.files || !req.files.excel) {
    return res.status(400).send("No se subió ningún archivo Excel");
  }

  const workbook = xlsx.read(req.files.excel.data, { type: "buffer" });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const data = xlsx.utils.sheet_to_json(sheet);

  try {
    await Test.deleteMany({});
    const nuevosTests = data.map((row) => ({
      nombre: row.nombre || "",
      descripcion: row.descripcion || "",
      siglas: row.siglas || "",
      link: row.link || "",
    }));
    await Test.insertMany(nuevosTests);

    res.json({ message: "Tests cargados correctamente", tests: nuevosTests });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Registrar solicitud de test
app.post("/solicitar", async (req, res) => {
  const { test, docente } = req.body;
  if (!test || !docente) {
    return res.status(400).json({ error: "Faltan datos de solicitud" });
  }

  try {
    const nuevaSolicitud = new Solicitud({ test, docente });
    await nuevaSolicitud.save();
    res.json({ message: "Solicitud registrada" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Descargar Excel de informe
app.get("/informe-excel", async (req, res) => {
  try {
    const tests = await Test.find();
    const wb = xlsx.utils.book_new();
    const ws = xlsx.utils.json_to_sheet(
      tests.map((t) => ({
        nombre: t.nombre,
        descripcion: t.descripcion,
        siglas: t.siglas,
        link: t.link,
      }))
    );
    xlsx.utils.book_append_sheet(wb, ws, "Tests");

    const buf = xlsx.write(wb, { type: "buffer", bookType: "xlsx" });
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="informe-semestral.xlsx"'
    );
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.send(buf);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ====== Servir frontend React ======
app.use(express.static(path.join(__dirname, "build")));

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "build", "index.html"));
});

app.listen(PORT, () => console.log(`🚀 Servidor corriendo en puerto ${PORT}`));
