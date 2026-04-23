/**
 * pdfGenerator.js
 *
 * CAS 1 — template PDF  : pdf-lib + font TTF embarquée (Google Fonts)
 * CAS 2 — template image: jsPDF + font TTF embarquée via addFileToVFS
 * CAS 3 — sans template  : jsPDF A4 par défaut
 */

import { PDFDocument, rgb } from 'pdf-lib';
import { getFontById }      from './fonts';
import { loadFontBytes }    from './fontLoader';
import { jsPDF }            from 'jspdf';
import JSZip                from 'jszip';

const REF_H = 562;

/* ────────────────────────────────────────────────────────────
   Convertit un ArrayBuffer en base64 (pour jsPDF)
──────────────────────────────────────────────────────────── */
function arrayBufferToBase64(buffer) {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

/* ────────────────────────────────────────────────────────────
   Convertit hex couleur → composantes 0-1 (pour pdf-lib)
──────────────────────────────────────────────────────────── */
function hexToRgb01(hex) {
  return {
    r: parseInt(hex.slice(1, 3), 16) / 255,
    g: parseInt(hex.slice(3, 5), 16) / 255,
    b: parseInt(hex.slice(5, 7), 16) / 255,
  };
}

/* ────────────────────────────────────────────────────────────
   Convertit hex couleur → composantes 0-255 (pour jsPDF)
──────────────────────────────────────────────────────────── */
function hexToRgb255(hex) {
  return {
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16),
  };
}

/* ════════════════════════════════════════════════════════════
   generateOnePDF
════════════════════════════════════════════════════════════ */
export async function generateOnePDF(
  student,
  templateData,
  autoDownload = false,
  namePosition = null,
  fontSize     = 22,
  nameColor    = '#000000',
  nameOpacity  = 1,
  fontId       = 'playfair'
) {
  const fullName  = `${student.prenom} ${student.nom}`;
  const fontInfo  = getFontById(fontId);

  /* ── Charge les bytes TTF de la police choisie ── */
  const fontBytes = await loadFontBytes(fontId);

  /* ══════════════════════════════════════
     CAS 1 : template PDF → pdf-lib
  ══════════════════════════════════════ */
  if (templateData?.type === 'pdf') {
    const pdfBytes = templateData.pdfBytes;
    if (!pdfBytes) throw new Error('pdfBytes manquant dans templateData');

    const bytesCopy = pdfBytes.slice(0);
    const pdfDoc    = await PDFDocument.load(bytesCopy);
    const page      = pdfDoc.getPage(0);
    const { width: pageW, height: pageH } = page.getSize();

    /* Embarque la police TTF si disponible, sinon Helvetica */
    let font;
    if (fontBytes) {
      try {
        font = await pdfDoc.embedFont(fontBytes);
      } catch (e) {
        console.warn('embedFont échoué, fallback Helvetica:', e.message);
        const { StandardFonts } = await import('pdf-lib');
        font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      }
    } else {
      const { StandardFonts } = await import('pdf-lib');
      font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    }

    const xPos       = namePosition ? (namePosition.xPct / 100) * pageW : pageW / 2;
    const yPdfBottom = namePosition
      ? pageH - (namePosition.yPct / 100) * pageH
      : pageH / 2;
    const scaledSize = Math.round((fontSize / REF_H) * pageH);
    const textWidth  = font.widthOfTextAtSize(fullName, scaledSize);
    const { r, g, b } = hexToRgb01(nameColor);

    page.drawText(fullName, {
      x      : xPos - textWidth / 2,
      y      : yPdfBottom,
      size   : scaledSize,
      font,
      color  : rgb(r, g, b),
      opacity: nameOpacity,
    });

    const outBytes = await pdfDoc.save();
    const blob     = new Blob([outBytes], { type: 'application/pdf' });
    if (autoDownload) downloadBlob(blob, sanitizeFilename(student));
    return blob;
  }

  /* ══════════════════════════════════════
     CAS 2 : template image → jsPDF
  ══════════════════════════════════════ */
  if (templateData?.type === 'image') {
    const { hiResDataURL, dataURL, width: imgW, height: imgH } = templateData;
    const bg = hiResDataURL || dataURL;

    const orientation = imgW >= imgH ? 'landscape' : 'portrait';
    const doc = new jsPDF({ orientation, unit: 'px', format: [imgW, imgH], hotfixes: ['px_scaling'] });

    doc.addImage(bg, 'PNG', 0, 0, imgW, imgH);

    const nameX    = namePosition ? (namePosition.xPct / 100) * imgW : imgW / 2;
    const nameY    = namePosition ? (namePosition.yPct / 100) * imgH : imgH / 2;
    const scaledFS = Math.round((fontSize / REF_H) * imgH);
    const { r, g, b } = hexToRgb255(nameColor);

    /* Embarque la police TTF dans jsPDF si disponible */
    if (fontBytes) {
      try {
        const fontName   = fontInfo.label.replace(/\s+/g, '_');
        const base64Font = arrayBufferToBase64(fontBytes);
        doc.addFileToVFS(`${fontName}.ttf`, base64Font);
        doc.addFont(`${fontName}.ttf`, fontName, 'normal');
        doc.setFont(fontName, 'normal');
      } catch (e) {
        console.warn('jsPDF font embed échoué, fallback:', e.message);
        doc.setFont('helvetica', 'bold');
      }
    } else {
      doc.setFont('helvetica', 'bold');
    }

    doc.setFontSize(scaledFS);
    doc.setTextColor(r, g, b);
    doc.saveGraphicsState();
    doc.setGState(new doc.GState({ opacity: nameOpacity }));
    doc.text(fullName, nameX, nameY, { align: 'center' });
    doc.restoreGraphicsState();

    if (autoDownload) doc.save(sanitizeFilename(student));
    return doc;
  }

  /* ══════════════════════════════════════
     CAS 3 : pas de template → A4 jsPDF
  ══════════════════════════════════════ */
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  drawDefaultBackground(doc);

  const W = 297, H = 210;
  const nameX = namePosition ? (namePosition.xPct / 100) * W : W / 2;
  const nameY = namePosition ? (namePosition.yPct / 100) * H : H / 2 + 5;

  if (fontBytes) {
    try {
      const fontName   = fontInfo.label.replace(/\s+/g, '_');
      const base64Font = arrayBufferToBase64(fontBytes);
      doc.addFileToVFS(`${fontName}.ttf`, base64Font);
      doc.addFont(`${fontName}.ttf`, fontName, 'normal');
      doc.setFont(fontName, 'normal');
    } catch { doc.setFont('helvetica', 'bold'); }
  } else {
    doc.setFont('helvetica', 'bold');
  }

  doc.setFontSize(fontSize);
  doc.setTextColor(0, 0, 0);
  doc.text(fullName, nameX, nameY, { align: 'center' });

  if (autoDownload) doc.save(sanitizeFilename(student));
  return doc;
}

/* ════════════════════════════════════════════════════════════
   generateAllPDFs — batch ZIP
════════════════════════════════════════════════════════════ */
export async function generateAllPDFs(
  students,
  templateData,
  namePosition = null,
  fontSize     = 22,
  nameColor    = '#000000',
  nameOpacity  = 1,
  fontId       = 'playfair'
) {
  const zip = new JSZip();

  for (const student of students) {
    const result = await generateOnePDF(
      student, templateData, false,
      namePosition, fontSize, nameColor, nameOpacity, fontId
    );
    const blob = result instanceof Blob ? result : result.output('blob');
    zip.file(sanitizeFilename(student), blob);
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const url     = URL.createObjectURL(zipBlob);
  const link    = document.createElement('a');
  link.href     = url;
  link.download = 'certificats.zip';
  link.click();
  URL.revokeObjectURL(url);

  return students.length;
}

/* ── Helpers ── */
function downloadBlob(blob, filename) {
  const url  = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href     = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function sanitizeFilename(student) {
  if (student.email?.trim())
    return student.email.trim().replace(/[^a-zA-Z0-9@._-]/g, '_') + '.pdf';
  return `${student.prenom}_${student.nom}.pdf`
    .replace(/\s+/g, '_')
    .replace(/[^a-zA-Z0-9_.-]/g, '');
}

function drawDefaultBackground(doc) {
  const W = 297, H = 210;
  doc.setFillColor(250, 247, 240);
  doc.rect(0, 0, W, H, 'F');
  doc.setDrawColor(201, 168, 76); doc.setLineWidth(2);
  doc.rect(6, 6, W - 12, H - 12);
  doc.setLineWidth(0.4); doc.setDrawColor(230, 200, 130);
  doc.rect(10, 10, W - 20, H - 20);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(22);
  doc.setTextColor(44, 31, 14);
  doc.text('CERTIFICAT DE RÉUSSITE', W / 2, 45, { align: 'center' });
  doc.setDrawColor(201, 168, 76); doc.setLineWidth(0.8);
  doc.line(W / 2 - 45, 52, W / 2 + 45, 52);
  doc.setFont('helvetica', 'italic'); doc.setFontSize(13);
  doc.setTextColor(139, 96, 64);
  doc.text('est décerné à', W / 2, 68, { align: 'center' });
}
