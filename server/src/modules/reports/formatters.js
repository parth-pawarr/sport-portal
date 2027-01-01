const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');

function renderPdfReport(title, columns, rows) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 40 });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(18).fillColor('#0f172a').text(title);
    doc.moveDown(0.5);
    doc
      .fontSize(10)
      .fillColor('#64748b')
      .text(`Generated: ${new Date().toISOString().slice(0, 10)}`);
    doc.moveDown(1);

    doc
      .fontSize(10)
      .fillColor('#0f172a')
      .text(columns.map((c) => c.header).join('  |  '));
    doc.moveDown(0.3);
    for (const row of rows) {
      doc
        .fontSize(9)
        .fillColor('#334155')
        .text(columns.map((c) => String(row[c.key] ?? '')).join('  |  '));
    }
    if (!rows.length) {
      doc.fontSize(10).fillColor('#64748b').text('No records found.');
    }
    doc.end();
  });
}

async function renderExcelReport(sheetName, columns, rows) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(sheetName.slice(0, 31));
  sheet.columns = columns.map((c) => ({
    header: c.header,
    key: c.key,
    width: 22,
  }));
  rows.forEach((row) => sheet.addRow(row));
  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

module.exports = { renderExcelReport, renderPdfReport };
