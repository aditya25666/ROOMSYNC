const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

exports.generateAgreementPDF = async (agreement) => {
  const doc = new PDFDocument({ margin: 60, size: 'A4' });
  const filePath = path.join(__dirname, `../agreements/${agreement._id}.pdf`);
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  return new Promise((resolve, reject) => {
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    const blue = '#1e40af', dark = '#1f2937', mid = '#6b7280', light = '#f3f6ff';

    doc.rect(0, 0, doc.page.width, 100).fill(blue);
    doc.fillColor('#fff').fontSize(24).font('Helvetica-Bold').text('ROOM RENTAL AGREEMENT', 60, 30, { align: 'center' });
    doc.fillColor('rgba(255,255,255,0.75)').fontSize(11).font('Helvetica').text('RoomSync — Digital Tenancy Agreement', 60, 62, { align: 'center' });
    doc.moveDown(3);

    doc.fillColor(mid).fontSize(10).text(`Agreement ID: ${agreement._id}`, { align: 'right' });
    doc.text(`Generated: ${new Date().toLocaleDateString('en-IN', { dateStyle: 'long' })}`, { align: 'right' });
    doc.moveDown(1.5);

    const section = (label) => {
      doc.moveDown(0.5);
      doc.rect(60, doc.y, doc.page.width - 120, 22).fill(light);
      doc.fillColor(blue).fontSize(11).font('Helvetica-Bold').text(label, 68, doc.y - 17);
      doc.moveDown(0.8);
    };
    const row = (label, value) => {
      doc.fillColor(mid).fontSize(10).font('Helvetica').text(label, 68, doc.y, { continued: true, width: 160 });
      doc.fillColor(dark).font('Helvetica-Bold').text(value || '—', { width: 300 });
    };

    section('PARTIES');
    row('Landlord:', agreement.owner?.name || 'N/A');
    row('Owner Contact:', agreement.owner?.phone || agreement.owner?.email || 'N/A');
    doc.moveDown(0.3);
    row('Tenant:', agreement.tenant?.name || 'N/A');
    row('Tenant Contact:', agreement.tenant?.phone || agreement.tenant?.email || 'N/A');

    section('PROPERTY DETAILS');
    row('Property:', agreement.listing?.title || 'N/A');
    row('Address:', agreement.listing?.location?.address || 'N/A');
    row('City:', agreement.listing?.location?.city || 'N/A');
    row('Room Type:', agreement.listing?.roomType || 'N/A');

    section('FINANCIAL TERMS');
    row('Monthly Rent:', `Rs. ${agreement.terms?.rent?.toLocaleString('en-IN') || 'N/A'}`);
    row('Security Deposit:', `Rs. ${agreement.terms?.deposit?.toLocaleString('en-IN') || 'N/A'}`);
    row('Duration:', agreement.terms?.duration || 'N/A');
    row('Start Date:', agreement.terms?.startDate ? new Date(agreement.terms.startDate).toLocaleDateString('en-IN') : 'N/A');
    row('End Date:', agreement.terms?.endDate ? new Date(agreement.terms.endDate).toLocaleDateString('en-IN') : 'N/A');

    section('TERMS & CONDITIONS');
    const clauses = [
      '1. Rent is due on or before the 5th of each month.',
      '2. Security deposit refunded within 30 days of vacating, less deductions for damages.',
      '3. Tenant shall not sublet without written consent of the owner.',
      '4. Tenant shall maintain the property in good condition.',
      '5. Either party may terminate with 30-day written notice.',
      '6. This agreement is governed by applicable Indian laws.',
    ];
    clauses.forEach(c => {
      doc.fillColor(dark).fontSize(10).font('Helvetica').text(c, 68, doc.y, { width: doc.page.width - 136 });
      doc.moveDown(0.3);
    });

    section('SIGNATURES');
    doc.moveDown(0.5);
    const sy = doc.y, lx = 68, rx = doc.page.width / 2 + 20;
    doc.fillColor(mid).fontSize(10).font('Helvetica').text('Owner / Landlord', lx, sy);
    doc.moveTo(lx, sy + 38).lineTo(lx + 180, sy + 38).stroke('#9ca3af');
    doc.fillColor(dark).fontSize(11).font('Helvetica-Bold').text(agreement.owner?.name || '', lx, sy + 42);
    doc.fillColor(mid).fontSize(9).font('Helvetica').text(`Date: ${new Date().toLocaleDateString('en-IN')}`, lx, sy + 55);
    doc.fillColor(mid).fontSize(10).font('Helvetica').text('Tenant', rx, sy);
    doc.moveTo(rx, sy + 38).lineTo(rx + 180, sy + 38).stroke('#9ca3af');
    doc.fillColor(dark).fontSize(11).font('Helvetica-Bold').text(agreement.tenant?.name || '', rx, sy + 42);
    doc.fillColor(mid).fontSize(9).font('Helvetica').text(`Date: ${new Date().toLocaleDateString('en-IN')}`, rx, sy + 55);

    doc.end();
    stream.on('finish', () => resolve(filePath));
    stream.on('error', reject);
  });
};
