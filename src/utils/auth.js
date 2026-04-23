/**
 * auth.js — Utilitaires authentification
 * L'URL du backend est lue depuis les variables d'environnement React
 * En dev  : http://localhost:5000/api  (.env.development)
 * En prod : https://TON_APP.onrender.com/api  (.env.production)
 */

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const TOKEN_KEY = 'emsi_cert_token';
const USER_KEY  = 'emsi_cert_user';

export async function login(username, password) {
  const res = await fetch(`${API_URL}/login`, {
    method : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body   : JSON.stringify({ username, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Erreur de connexion.');
  sessionStorage.setItem(TOKEN_KEY, data.token);
  sessionStorage.setItem(USER_KEY, JSON.stringify(data.user));
  return data;
}

export async function verifyToken() {
  const token = sessionStorage.getItem(TOKEN_KEY);
  if (!token) return false;
  try {
    const res = await fetch(`${API_URL}/verify`, {
      method : 'POST',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    });
    const data = await res.json();
    return data.valid === true;
  } catch { return false; }
}

export function logout() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

export function getToken()         { return sessionStorage.getItem(TOKEN_KEY); }
export function getUser()          { try { return JSON.parse(sessionStorage.getItem(USER_KEY)); } catch { return null; } }
export function isAuthenticated()  { return !!sessionStorage.getItem(TOKEN_KEY); }
