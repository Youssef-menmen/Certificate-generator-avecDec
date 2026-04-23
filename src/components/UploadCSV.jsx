import React, { useRef, useState } from 'react';
import Papa from 'papaparse';
import './UploadCSV.css';

/**
 * UploadCSV
 * Lit un fichier .csv et en extrait les colonnes nom/prenom/email.
 * Props:
 *   onLoaded(students: Array<{nom, prenom, email}>) — appelé après parsing OK
 *   onError(message: string) — appelé en cas d'erreur
 */
export default function UploadCSV({ onLoaded, onError }) {
  const inputRef   = useRef(null);
  const [fileName, setFileName] = useState('');
  const [dragging, setDragging] = useState(false);

  /* ── Parse le fichier CSV ── */
  const parseFile = (file) => {
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      onError('❌ Le fichier doit avoir l\'extension .csv');
      return;
    }

    setFileName(file.name);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows = results.data;

        if (rows.length === 0) {
          onError('❌ Le fichier CSV est vide.');
          return;
        }

        /* Normalise les clés (minuscules, sans accents ni espaces) */
        const normalize = (str) =>
          str
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/\s+/g, '');

        const firstRow = rows[0];
        const keys     = Object.keys(firstRow);
        const keyMap   = {};
        keys.forEach((k) => { keyMap[normalize(k)] = k; });

        /* Détecte les colonnes obligatoires */
        const nomKey    = keyMap['nom']    || keyMap['lastname'] || keyMap['name'];
        const prenomKey = keyMap['prenom'] || keyMap['firstname'] || keyMap['prenom'];
        const emailKey  = keyMap['email'];

        if (!nomKey || !prenomKey) {
          onError(
            '❌ Colonnes introuvables. Le CSV doit contenir "nom" et "prenom".\n' +
            `Colonnes détectées : ${keys.join(', ')}`
          );
          return;
        }

        const students = rows
          .map((row) => ({
            nom:    (row[nomKey]    || '').trim(),
            prenom: (row[prenomKey] || '').trim(),
            email:  emailKey ? (row[emailKey] || '').trim() : '',
          }))
          .filter((s) => s.nom && s.prenom); /* Ignore les lignes vides */

        if (students.length === 0) {
          onError('❌ Aucune ligne valide trouvée dans le CSV.');
          return;
        }

        onLoaded(students);
      },
      error: (err) => {
        onError(`❌ Erreur de lecture : ${err.message}`);
      },
    });
  };

  /* ── Handlers ── */
  const handleChange = (e) => parseFile(e.target.files[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    parseFile(e.dataTransfer.files[0]);
  };

  const handleDragOver  = (e) => { e.preventDefault(); setDragging(true); };
  const handleDragLeave = ()  => setDragging(false);

  return (
    <div
      className={`csv-drop ${dragging ? 'csv-drop--active' : ''} ${fileName ? 'csv-drop--loaded' : ''}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => inputRef.current.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && inputRef.current.click()}
      aria-label="Zone d'upload CSV"
    >
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        onChange={handleChange}
        className="visually-hidden"
      />

      <span className="csv-icon">{fileName ? '📋' : '📄'}</span>

      <div className="csv-drop-text">
        {fileName ? (
          <>
            <strong>{fileName}</strong>
            <span>Cliquez pour changer de fichier</span>
          </>
        ) : (
          <>
            <strong>Glissez votre fichier CSV ici</strong>
            <span>ou cliquez pour parcourir</span>
          </>
        )}
      </div>

      <div className="csv-hint">
        Colonnes attendues : <code>nom</code>, <code>prenom</code>, <code>email</code> (optionnel)
      </div>
    </div>
  );
}
