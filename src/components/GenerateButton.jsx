import React from 'react';
import { generateAllPDFs } from '../utils/pdfGenerator';
import './GenerateButton.css';

export default function GenerateButton({ students, templateData, namePosition, fontSize = 22, nameColor = '#000000', nameOpacity = 1, fontId = 'playfair', onStart, onDone, onError, generating }) {
  const canGenerate = students.length > 0 && !generating;

  const handleGenerate = async () => {
    if (!canGenerate) return;
    onStart();
    try {
      const count = await generateAllPDFs(students, templateData, namePosition, fontSize, nameColor, nameOpacity, fontId);
      onDone(count);
    } catch (err) {
      onError(`❌ Erreur lors de la génération : ${err.message}`);
    }
  };

  return (
    <div className="generate-area">
      <button
        className={`btn btn-primary generate-btn ${generating ? 'generate-btn--loading' : ''}`}
        onClick={handleGenerate}
        disabled={!canGenerate}
      >
        {generating
          ? <><span className="spinner" /> Génération en cours…</>
          : <><span>📄</span> Générer tous les certificats ({students.length})</>}
      </button>
      {students.length === 0 && (
        <p className="generate-hint">Importez d'abord un fichier CSV pour activer la génération.</p>
      )}
      {students.length > 0 && !generating && (
        <p className="generate-hint">
          Un fichier <strong>.zip</strong> contenant {students.length} PDF sera téléchargé automatiquement.
        </p>
      )}
    </div>
  );
}
