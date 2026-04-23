import { getFontById, loadGoogleFont } from '../utils/fonts';
import React, { useRef, useEffect } from 'react';
import './CertificatePreview.css';

const CANVAS_W = 794;

/**
 * CertificatePreview
 * Props:
 *   student      : { nom, prenom } | null
 *   templateData : { type, previewURL, width, height, ... } | null
 *   namePosition : { xPct, yPct } | null
 */
const REF_H = 562;

export default function CertificatePreview({ student, templateData, namePosition, fontSize = 22, nameColor = '#000000', nameOpacity = 1, fontId = 'playfair' }) {
  const canvasRef = useRef(null);

  const previewURL = templateData?.previewURL || null;
  const imgW = templateData?.previewWidth  || templateData?.width  || CANVAS_W;
  const imgH = templateData?.previewHeight || templateData?.height || 562;
  const canvasH = Math.round(CANVAS_W * (imgH / imgW));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width  = CANVAS_W;
    canvas.height = canvasH;

    const ctx = canvas.getContext('2d');

    const getNameXY = () => {
      if (namePosition) {
        return {
          x: (namePosition.xPct / 100) * CANVAS_W,
          y: (namePosition.yPct / 100) * canvasH,
        };
      }
      return { x: CANVAS_W / 2, y: canvasH / 2 };
    };

    const drawName = () => {
      if (!student) return;
      const { x, y } = getNameXY();
      ctx.shadowColor = 'rgba(0,0,0,0.2)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2;
      const r = parseInt(nameColor.slice(1,3),16);
      const g = parseInt(nameColor.slice(3,5),16);
      const b = parseInt(nameColor.slice(5,7),16);
      ctx.globalAlpha  = nameOpacity;
      ctx.fillStyle    = `rgba(${r},${g},${b},${nameOpacity})`;
      const scaledFont = Math.round((fontSize / REF_H) * canvasH);
      const fontFamily = getFontById(fontId).family;
      ctx.font         = `bold ${scaledFont}px ${fontFamily}`;
      ctx.textAlign    = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${student.prenom} ${student.nom}`, x, y);
      ctx.globalAlpha = 1;
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
    };

    loadGoogleFont(getFontById(fontId));

    if (previewURL) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, CANVAS_W, canvasH);
        ctx.drawImage(img, 0, 0, CANVAS_W, canvasH);
        drawName();
      };
      img.src = previewURL;
    } else {
      drawDefault(ctx, CANVAS_W, canvasH);
      drawName();
    }
  }, [student, templateData, namePosition, fontSize, nameColor, nameOpacity, fontId, canvasH, previewURL]);

  return (
    <div className="preview-wrapper">
      <canvas ref={canvasRef} width={CANVAS_W} height={canvasH} className="preview-canvas" />
      {!student && (
        <div className="preview-placeholder">
          <span>📋</span>
          <p>Importez un CSV pour voir l'aperçu</p>
        </div>
      )}
    </div>
  );
}

function drawDefault(ctx, W, H) {
  ctx.clearRect(0, 0, W, H);
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#FAF7F0'); grad.addColorStop(1, '#F2EDE0');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#C9A84C'; ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, W - 36, H - 36);
  ctx.strokeStyle = 'rgba(201,168,76,0.4)'; ctx.lineWidth = 1.5;
  ctx.strokeRect(28, 28, W - 56, H - 56);
  ctx.fillStyle = '#2C1F0E';
  ctx.font = 'bold 28px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('CERTIFICAT DE RÉUSSITE', W / 2, H * 0.25);
  ctx.strokeStyle = '#C9A84C'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W/2-120, H*0.32); ctx.lineTo(W/2+120, H*0.32); ctx.stroke();
  ctx.fillStyle = '#8B6040';
  ctx.font = 'italic 16px "Playfair Display", Georgia, serif';
  ctx.fillText('est décerné à', W / 2, H * 0.4);
}
