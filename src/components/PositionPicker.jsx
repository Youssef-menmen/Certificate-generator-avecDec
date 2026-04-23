import React, { useRef, useEffect, useState, useCallback } from 'react';
import './PositionPicker.css';
import { FONTS, loadGoogleFont, getFontById } from '../utils/fonts';

const CANVAS_W   = 794;
const REF_HEIGHT = 562;

export default function PositionPicker({
  previewURL, previewWidth, previewHeight,
  namePosition, onPosition,
  fontSize, onFontSize,
  nameColor, onNameColor,
  nameOpacity, onNameOpacity,
  fontId, onFontId,
  previewName,
}) {
  const canvasRef = useRef(null);
  const [hovering, setHovering] = useState(false);

  const ratio      = previewHeight / previewWidth;
  const canvasW    = CANVAS_W;
  const canvasH    = Math.round(CANVAS_W * ratio);
  const scaledFont = Math.round((fontSize / REF_HEIGHT) * canvasH);
  const fontFamily = getFontById(fontId).family;

  /* Charge la font Google avant de redessiner */
  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !previewURL) return;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvasW, canvasH);
      ctx.drawImage(img, 0, 0, canvasW, canvasH);
      if (namePosition) {
        const px = (namePosition.xPct / 100) * canvasW;
        const py = (namePosition.yPct / 100) * canvasH;
        ctx.save();
        ctx.globalAlpha   = nameOpacity;
        ctx.fillStyle     = nameColor;
        ctx.font          = `bold ${scaledFont}px ${fontFamily}`;
        ctx.textAlign     = 'center';
        ctx.textBaseline  = 'middle';
        ctx.shadowColor   = 'rgba(0,0,0,0.15)';
        ctx.shadowBlur    = 4;
        ctx.shadowOffsetY = 2;
        ctx.fillText(previewName || 'Prénom Nom', px, py);
        ctx.restore();
        drawCrosshair(ctx, px, py);
      }
    };
    img.src = previewURL;
  }, [previewURL, namePosition, previewName, canvasW, canvasH, scaledFont, fontFamily, nameColor, nameOpacity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width  = canvasW;
    canvas.height = canvasH;
    redraw();
  }, [canvasW, canvasH, redraw]);

  useEffect(() => {
    const font = getFontById(fontId);
    loadGoogleFont(font).then(() => redraw());
  }, [fontId, redraw]);

  const getCoords = (e) => {
    const canvas = canvasRef.current;
    const rect   = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvasW / rect.width);
    const y = (e.clientY - rect.top)  * (canvasH / rect.height);
    return {
      xPct: parseFloat(((x / canvasW) * 100).toFixed(2)),
      yPct: parseFloat(((y / canvasH) * 100).toFixed(2)),
    };
  };

  const presetColors = [
    { hex: '#000000', label: 'Noir' },
    { hex: '#FFFFFF', label: 'Blanc' },
    { hex: '#1a1a2e', label: 'Marine' },
    { hex: '#9A6F2A', label: 'Or' },
    { hex: '#1E3A5F', label: 'Bleu' },
    { hex: '#6B2D2D', label: 'Bordeaux' },
    { hex: '#2D6B4A', label: 'Vert' },
    { hex: '#4A4A4A', label: 'Gris' },
  ];

  return (
    <div className="picker-wrapper">

      <div className={`picker-hint ${namePosition ? 'picker-hint--set' : ''}`}>
        {namePosition ? '✅ Position définie — cliquez pour ajuster' : '👆 Cliquez sur le certificat pour placer le nom'}
      </div>

      <div
        className={`picker-canvas-wrapper ${hovering ? 'picker-canvas-wrapper--hover' : ''}`}
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
      >
        <canvas
          ref={canvasRef}
          width={canvasW}
          height={canvasH}
          className="picker-canvas"
          onClick={(e) => onPosition(getCoords(e))}
        />
        <div className="picker-cursor-hint">＋</div>
      </div>

      <div className="picker-controls">

        {/* ── Police ── */}
        <div className="font-size-control">
          <div className="font-size-label">
            <span className="font-size-icon">𝓕</span>
            <span>Style de police</span>
          </div>
          <div className="font-grid">
            {FONTS.map(f => (
              <button
                key={f.id}
                className={`font-option ${fontId === f.id ? 'font-option--active' : ''}`}
                style={{ fontFamily: f.family }}
                onClick={() => onFontId(f.id)}
                title={f.label}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Taille ── */}
        <div className="font-size-control">
          <label className="font-size-label">
            <span className="font-size-icon">Aa</span>
            <span>Taille du nom</span>
            <span className="font-size-value">{fontSize} px</span>
          </label>
          <div className="slider-row">
            <span className="slider-bound">A</span>
            <input type="range" min={8} max={60} step={1} value={fontSize}
              onChange={(e) => onFontSize(Number(e.target.value))}
              className="font-slider" />
            <span className="slider-bound slider-bound--lg">A</span>
          </div>
        </div>

        {/* ── Couleur ── */}
        <div className="color-control">
          <div className="color-label-row">
            <span className="color-label-icon">🎨</span>
            <span className="color-label-text">Couleur du texte</span>
            <div className="color-preview-pill" style={{ background: nameColor }}>
              <span style={{ color: nameColor === '#FFFFFF' ? '#555' : 'white', fontSize: '0.7rem', fontWeight: 700 }}>
                {nameColor.toUpperCase()}
              </span>
            </div>
          </div>
          <div className="color-presets">
            {presetColors.map(({ hex, label }) => (
              <button key={hex}
                className={`color-swatch ${nameColor === hex ? 'color-swatch--active' : ''}`}
                style={{ background: hex, border: hex === '#FFFFFF' ? '1.5px solid #ccc' : 'none' }}
                onClick={() => onNameColor(hex)} title={label} />
            ))}
            <label className="color-swatch color-swatch--custom" title="Couleur personnalisée">
              <input type="color" value={nameColor}
                onChange={(e) => onNameColor(e.target.value)}
                className="visually-hidden" />
              <span>＋</span>
            </label>
          </div>
        </div>

        {/* ── Transparence ── */}
        <div className="font-size-control">
          <label className="font-size-label">
            <span className="font-size-icon">◑</span>
            <span>Transparence</span>
            <span className="font-size-value">{Math.round(nameOpacity * 100)}%</span>
          </label>
          <div className="slider-row">
            <span className="slider-bound" style={{ opacity: 0.2 }}>A</span>
            <input type="range" min={0} max={1} step={0.01} value={nameOpacity}
              onChange={(e) => onNameOpacity(Number(e.target.value))}
              className="font-slider opacity-slider"
              style={{ background: `linear-gradient(to right, transparent, ${nameColor} ${nameOpacity*100}%, #e0d8c8 ${nameOpacity*100}%)` }} />
            <span className="slider-bound slider-bound--lg">A</span>
          </div>
        </div>

        {namePosition && (
          <button className="btn-reset-pos" onClick={() => onPosition(null)}>
            ✕ Réinitialiser la position
          </button>
        )}

      </div>
    </div>
  );
}

function drawCrosshair(ctx, x, y) {
  const size = 16, r = 5;
  ctx.save(); ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(220,38,38,0.9)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(220,38,38,0.8)'; ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x-size,y); ctx.lineTo(x-r-2,y); ctx.moveTo(x+r+2,y); ctx.lineTo(x+size,y); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x,y-size); ctx.lineTo(x,y-r-2); ctx.moveTo(x,y+r+2); ctx.lineTo(x,y+size); ctx.stroke();
  ctx.restore();
}
