/**
 * Login.jsx — Page de connexion EMSI
 *
 * Rôle :
 *  - Affiche le formulaire username + password
 *  - Envoie les credentials au backend via auth.js
 *  - Si succès → appelle onLoginSuccess() → App se débloque
 *  - Si échec → affiche message d'erreur
 */

import React, { useState } from 'react';
import { login } from '../utils/auth';
import './Login.css';

export default function Login({ onLoginSuccess }) {
  const [username, setUsername]   = useState('');
  const [password, setPassword]   = useState('');
  const [showPass, setShowPass]   = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');
  const [attempts, setAttempts]   = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setError('');
    setLoading(true);

    try {
      const data = await login(username.trim(), password);
      onLoginSuccess(data.user);
    } catch (err) {
      setAttempts(a => a + 1);
      setError(err.message || 'Identifiants incorrects.');
      setPassword('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      {/* ── Animated background ── */}
      <div className="login-bg">
        <div className="login-bg-orb login-bg-orb--1" />
        <div className="login-bg-orb login-bg-orb--2" />
        <div className="login-bg-orb login-bg-orb--3" />
        <div className="login-bg-grid" />
      </div>

      {/* ── Login card ── */}
      <div className="login-card">

        {/* Header logos */}
        <div className="login-header">
          <img
            src="https://emsi.ma/wp-content/uploads/2024/03/logo-vert.png"
            alt="EMSI"
            className="login-logo-emsi"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
          <span className="login-logos-sep" />
          <div className="login-service-label">
            <span className="login-service-name">Service E-Learning</span>
          </div>
        </div>

        {/* Title */}
        <div className="login-title-block">
          <div className="login-icon">🔐</div>
          <h1 className="login-title">Connexion</h1>
          <p className="login-subtitle">Accès réservé aux administrateurs</p>
        </div>

        {/* Form */}
        <form className="login-form" onSubmit={handleSubmit} noValidate>

          {/* Username */}
          <div className="login-field">
            <label className="login-label" htmlFor="username">
              👤 Nom d'utilisateur
            </label>
            <input
              id="username"
              type="text"
              className={`login-input ${error ? 'login-input--error' : ''}`}
              placeholder="youssef.assid"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              autoFocus
              disabled={loading}
            />
          </div>

          {/* Password */}
          <div className="login-field">
            <label className="login-label" htmlFor="password">
              🔑 Mot de passe
            </label>
            <div className="login-input-wrap">
              <input
                id="password"
                type={showPass ? 'text' : 'password'}
                className={`login-input login-input--password ${error ? 'login-input--error' : ''}`}
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                disabled={loading}
              />
              <button
                type="button"
                className="login-toggle-pass"
                onClick={() => setShowPass(s => !s)}
                tabIndex={-1}
                aria-label={showPass ? 'Masquer' : 'Afficher'}
              >
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="login-error" role="alert">
              <span>⚠️</span>
              <span>{error}</span>
              {attempts >= 3 && (
                <p className="login-error-hint">
                  Vérifiez vos identifiants ou contactez votre administrateur système.
                </p>
              )}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="login-btn"
            disabled={loading || !username || !password}
          >
            {loading ? (
              <><span className="login-spinner" /> Vérification en cours…</>
            ) : (
              <><span>🚀</span> Se connecter</>
            )}
          </button>

        </form>

        {/* Footer */}
        <div className="login-footer">
          <span>🛡️ Connexion sécurisée · Session de 8h</span>
        </div>

      </div>
    </div>
  );
}
