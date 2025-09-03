
const XLSX = require('xlsx');
const PDFDocument = require('pdfkit');

let testInventory = [];

const importExcel = (file) => {
    const workbook = XLSX.read(file.data, { type: 'buffer' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    testInventory = XLSX.utils.sheet_to_json(sheet);
    return testInventory;
};

const generateReport = () => {
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    const buffers = [];
    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => {});
    doc.fontSize(20).text('Reporte de Test Psicológicos', { align: 'center' });
    doc.moveDown();
    testInventory.forEach(test => {
        doc.fontSize(12).text(`Test: ${test.Nombre}, Entregado a: ${test.Usuario}, Usos: ${test.Usos}`);
    });
    doc.end();
    return new Promise((resolve, reject) => {
        doc.on('end', () => resolve(Buffer.concat(buffers)));
        doc.on('error', reject);
    });
};

module.exports = { importExcel, generateReport };
