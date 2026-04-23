/**
 * templateLoader.js
 *
 * Charge un template certificat (image PNG/JPG ou PDF).
 *
 * Pour les PDF : stocke les bytes dans un ArrayBuffer de référence.
 * Le getter pdfBytes retourne une COPIE fraîche via slice(0) à chaque appel,
 * ce qui évite l'erreur "ArrayBuffer already detached" de pdf-lib/pdf.js.
 */

let pdfjsLib = null;

async function getPdfJs() {
  if (pdfjsLib) return pdfjsLib;
  await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
  pdfjsLib = window['pdfjs-dist/build/pdf'];
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  return pdfjsLib;
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
    const s = document.createElement('script');
    s.src = src; s.onload = resolve;
    s.onerror = () => reject(new Error(`Impossible de charger ${src}`));
    document.head.appendChild(s);
  });
}

/* ─────────────────────────────────────────────────────────────
   loadTemplate(file) → Promise<templateData>
───────────────────────────────────────────────────────────── */
export async function loadTemplate(file) {
  const isPDF = file.type === 'application/pdf' || file.name.endsWith('.pdf');
  return isPDF ? loadPDFTemplate(file) : loadImageTemplate(file);
}

/* ── Image (PNG / JPG) ── */
async function loadImageTemplate(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataURL = e.target.result;
      const img = new Image();
      img.onload = () => resolve({
        type         : 'image',
        previewURL   : dataURL,
        hiResDataURL : dataURL,
        dataURL,
        width        : img.naturalWidth,
        height       : img.naturalHeight,
        previewWidth : img.naturalWidth,
        previewHeight: img.naturalHeight,
      });
      img.onerror = () => reject(new Error('Image invalide'));
      img.src = dataURL;
    };
    reader.onerror = () => reject(new Error('Lecture échouée'));
    reader.readAsDataURL(file);
  });
}

/* ── PDF ── */
async function loadPDFTemplate(file) {
  const pdfjs = await getPdfJs();

  /* Lit les bytes UNE SEULE FOIS et les garde dans un ArrayBuffer de référence */
  const originalBuffer = await file.arrayBuffer();

  /* Fonction utilitaire : crée une copie fraîche à chaque appel */
  const freshCopy = () => originalBuffer.slice(0);

  /* Render une page à l'échelle donnée */
  async function renderPage(scale) {
    const copy   = freshCopy();
    const doc    = await pdfjs.getDocument({ data: new Uint8Array(copy) }).promise;
    const page   = await doc.getPage(1);
    const vp     = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = vp.width; canvas.height = vp.height;
    await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
    return { dataURL: canvas.toDataURL('image/png'), width: vp.width, height: vp.height };
  }

  /* Dimensions originales */
  const origDoc  = await pdfjs.getDocument({ data: new Uint8Array(freshCopy()) }).promise;
  const origPage = await origDoc.getPage(1);
  const origVp   = origPage.getViewport({ scale: 1 });
  const widthPx  = Math.round(origVp.width  * (96 / 72));
  const heightPx = Math.round(origVp.height * (96 / 72));

  /* Aperçu ×2 pour l'affichage dans l'app */
  const preview = await renderPage(2);

  return {
    type         : 'pdf',
    previewURL   : preview.dataURL,
    hiResDataURL : preview.dataURL,   // utilisé uniquement pour l'aperçu canvas
    dataURL      : null,
    width        : widthPx,
    height       : heightPx,
    previewWidth : preview.width,
    previewHeight: preview.height,
    /* Getter : retourne une copie fraîche des bytes PDF à chaque appel */
    get pdfBytes() { return new Uint8Array(freshCopy()); },
  };
}
