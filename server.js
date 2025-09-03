const express = require("express");
const fileUpload = require("express-fileupload");
const cors = require("cors");
const xlsx = require("xlsx");

const app = express();
app.use(cors());
app.use(fileUpload());
app.use(express.json()); // Necesario para leer JSON en solicitudes

let tests = [];       // Aquí guardamos los tests
let solicitudes = []; // Aquí guardamos las solicitudes de docentes

// =========================
// 📌 SUBIR INVENTARIO EXCEL
// =========================
app.post("/upload", (req, res) => {
  if (!req.files || !req.files.excel) {
    return res.status(400).send("No se subió ningún archivo");
  }

  const file = req.files.excel;

  try {
    const workbook = xlsx.read(file.data, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    tests = xlsx.utils.sheet_to_json(sheet); // Guardamos los tests
    console.log("Tests cargados:", tests);

    res.send("Archivo subido y tests cargados correctamente");
  } catch (err) {
    res.status(500).send("Error al procesar el Excel: " + err.message);
  }
});

// =========================
// 📌 OBTENER INVENTARIO
// =========================
app.get("/tests", (req, res) => {
  res.json(tests);
});

// =========================
// 📌 REGISTRAR SOLICITUD DE TEST
// =========================
app.post("/solicitar", (req, res) => {
  const { test, docente } = req.body;

  if (!test || !docente) {
    return res.status(400).send({ message: "Faltan datos de la solicitud" });
  }

  const registro = {
    test,
    docente,
    fecha: new Date().toISOString(),
  };

  solicitudes.push(registro);
  console.log("Solicitud registrada:", registro);

  res.send({ message: "Solicitud guardada", registro });
});

// =========================
// 📌 OBTENER TODAS LAS SOLICITUDES (JSON)
// =========================
app.get("/solicitudes", (req, res) => {
  res.json(solicitudes);
});

// =========================
// 📌 DESCARGAR INFORME EN EXCEL
// =========================
app.get("/informe-excel", (req, res) => {
  const wb = xlsx.utils.book_new();
  const ws = xlsx.utils.json_to_sheet(solicitudes);

  xlsx.utils.book_append_sheet(wb, ws, "Solicitudes");

  const buffer = xlsx.write(wb, { type: "buffer", bookType: "xlsx" });

  res.setHeader("Content-Disposition", "attachment; filename=informe.xlsx");
  res.type("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.send(buffer);
});

app.listen(5000, () => console.log("Servidor corriendo en puerto 5000"));
