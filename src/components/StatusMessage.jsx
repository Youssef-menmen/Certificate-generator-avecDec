import React, { useEffect } from 'react';
import './StatusMessage.css';

/**
 * StatusMessage
 * Affiche un message d'état (success / error / info).
 * Se ferme automatiquement après 6 secondes.
 * Props:
 *   type    : 'success' | 'error' | 'info'
 *   text    : string
 *   onClose : () => void
 */
export default function StatusMessage({ type, text, onClose }) {
  /* Auto-close after 6s for non-error messages */
  useEffect(() => {
    if (type === 'error') return;
    const timer = setTimeout(onClose, 6000);
    return () => clearTimeout(timer);
  }, [type, text, onClose]);

  const icons = { success: '✅', error: '❌', info: 'ℹ️' };

  return (
    <div className={`status-message status-message--${type}`} role="alert">
      <span className="status-icon">{icons[type] || 'ℹ️'}</span>
      <p className="status-text">{text}</p>
      <button
        className="status-close"
        onClick={onClose}
        aria-label="Fermer"
      >×</button>
    </div>
  );
}
