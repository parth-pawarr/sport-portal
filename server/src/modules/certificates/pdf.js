const PDFDocument = require('pdfkit');

const typeLabels = {
  participant: 'Certificate of Participation',
  winner: 'Certificate of Excellence - Winner',
  runner_up: 'Certificate of Merit - Runner-Up',
  outstanding: 'Certificate of Outstanding Performance',
};

function renderCertificatePdf(cert) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      layout: 'landscape',
      margin: 50,
    });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc
      .rect(24, 24, doc.page.width - 48, doc.page.height - 48)
      .stroke('#0f172a');
    doc.moveDown(1.5);
    doc
      .fontSize(16)
      .fillColor('#0f172a')
      .text('K.K. Wagh Sports Portal', { align: 'center' });
    doc.moveDown(0.8);
    doc
      .fontSize(30)
      .fillColor('#1e293b')
      .text(typeLabels[cert.type] ?? 'Certificate', { align: 'center' });
    doc.moveDown(1.2);
    doc
      .fontSize(14)
      .fillColor('#475569')
      .text('This certificate is proudly presented to', { align: 'center' });
    doc.moveDown(0.6);
    doc
      .fontSize(28)
      .fillColor('#0f172a')
      .text(cert.player_name ?? 'Student', { align: 'center' });
    doc.moveDown(0.6);
    doc
      .fontSize(14)
      .fillColor('#475569')
      .text(
        `for ${cert.type.replaceAll('_', ' ')} in ${cert.tournament_name ?? 'Tournament'}.`,
        { align: 'center' },
      );
    doc.moveDown(2.5);
    doc
      .fontSize(11)
      .fillColor('#64748b')
      .text(`Certificate No: ${cert.certificate_no}`, { align: 'center' });
    doc.text(
      `Issued: ${new Date(cert.created_at || Date.now()).toISOString().slice(0, 10)}`,
      { align: 'center' },
    );

    doc.end();
  });
}

module.exports = { renderCertificatePdf };
