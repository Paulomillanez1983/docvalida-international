import { jsPDF } from 'jspdf';
import { LegalDocument } from '../../types';

export const generateAuditCertificate = (doc: LegalDocument): void => {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  // Background Header Styling
  pdf.setFillColor(15, 23, 42); // slate-900
  pdf.rect(0, 0, 210, 40, 'F');

  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(18);
  pdf.text('DOCVALIDA INTERNATIONAL', 20, 18);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.setTextColor(148, 163, 184); // slate-400
  pdf.text('Certificado de Veracidad Digital & Cadena de Custodia Transfronteriza', 20, 26);
  pdf.text('Validez Internacional: Convenio de La Haya (1961) | eIDAS UE 910/2014 | Ley Arg. 25.506', 20, 32);

  // Document Info Section
  pdf.setTextColor(30, 41, 59); // slate-800
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('1. Datos del Documento y Registro', 20, 52);

  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Identificador de Custodia: ${doc.id}`, 20, 60);
  pdf.text(`Tipo de Documento: ${doc.documentType.replace('_', ' ')}`, 20, 66);
  pdf.text(`Título / Asunto: ${doc.title}`, 20, 72);
  pdf.text(`Fecha y Hora de Emisión (UTC): ${new Date(doc.createdAt).toLocaleString('es-ES')}`, 20, 78);
  pdf.text(`País Origen: ${doc.legal.paisOrigen}  ==>  País Destino: ${doc.legal.paisDestino}`, 20, 84);

  // Divider
  pdf.setDrawColor(226, 232, 240);
  pdf.line(20, 90, 190, 90);

  // Cryptographic Section
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('2. Evidencia Criptográfica Inmutable', 20, 102);

  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Huella Criptográfica SHA-256 (Hash Original):', 20, 110);
  pdf.setFont('courier', 'normal');
  pdf.setFontSize(8);
  pdf.text(doc.crypto.hashSha256, 20, 115);

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9);
  pdf.text('Huella de Integridad Robusta SHA-512:', 20, 123);
  pdf.setFont('courier', 'normal');
  pdf.setFontSize(7.5);
  pdf.text(doc.crypto.hashSha512, 20, 128);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.text(`Sello de Tiempo (TSA Nonce): ${doc.crypto.nonce}`, 20, 136);
  pdf.text(`Token de Validación Digital: ${doc.crypto.verificationToken}`, 20, 142);

  // Divider
  pdf.line(20, 148, 190, 148);

  // Notarial Section
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('3. Atestación Notarial & Apostilla de La Haya', 20, 160);

  pdf.setFontSize(9.5);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Colegio Notarial: ${doc.legal.colegioEscribanos}`, 20, 168);
  pdf.text(`Escribano/a Certificante: ${doc.legal.escribanoNombre} (${doc.legal.matricula})`, 20, 174);
  pdf.text(`Acta Notarial / Fojas: ${doc.legal.actaNumero}`, 20, 180);
  pdf.text(`Código e-Apostilla (CVE Cancillería): ${doc.legal.eApostilleCve}`, 20, 186);
  pdf.text(`Fecha de Legalización Oficial: ${doc.legal.fechaLegalizacion}`, 20, 192);

  // Legal Guarantee Box
  pdf.setFillColor(248, 250, 252);
  pdf.rect(20, 202, 170, 48, 'F');
  pdf.setDrawColor(203, 213, 225);
  pdf.rect(20, 202, 170, 48, 'S');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(10);
  pdf.text('DECLARACIÓN DE VALIDEZ JURÍDICA EN ESPAÑA / UNIÓN EUROPEA', 25, 210);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.5);
  const legalText = `Este certificado atestigua que la copia digitalizada corresponde de manera idéntica y sin adulteración al documento original en soporte papel legalizado ante escribano público en la República Argentina. Conforme al Convenio de La Haya de 1961 y su sistema de e-Apostilla verificado en línea, así como el Reglamento eIDAS (UE) N° 910/2014, este instrumento digital goza de pleno valor probatorio y eficacia ante autoridades sanitarias, judiciales y administrativas en el Reino de España.`;
  const splitText = pdf.splitTextToSize(legalText, 160);
  pdf.text(splitText, 25, 217);

  // Footer
  pdf.setFontSize(8);
  pdf.setTextColor(100, 116, 139);
  pdf.text(`Documento generado por DocValida Bridge. Verificación pública: https://docvalida.vercel.app/verify/${doc.id}`, 20, 280);

  pdf.save(`Certificado_Veracidad_${doc.id}.pdf`);
};
