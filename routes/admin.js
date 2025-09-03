
const express = require('express');
const router = express.Router();
const { importExcel, generateReport } = require('../utils/excelHandler');

router.post('/upload', async (req, res) => {
    if (!req.files || !req.files.file) return res.status(400).send('Archivo no enviado');
    const file = req.files.file;
    try {
        await importExcel(file);
        res.send('Tests cargados correctamente');
    } catch (err) {
        res.status(500).send(err.message);
    }
});

router.get('/report', async (req, res) => {
    try {
        const reportBuffer = await generateReport();
        res.setHeader('Content-Disposition', 'attachment; filename=report.pdf');
        res.send(reportBuffer);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

module.exports = router;
