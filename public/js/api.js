/* ════════════════════════════════════════════════════
   Aurum API Client
   Thin wrapper around fetch that handles auth headers,
   session storage, and 401 redirects.
════════════════════════════════════════════════════ */

const API = (() => {
  const BASE = '/api';
  const TOKEN_KEY = 'fo_token';
  const USER_KEY  = 'fo_user';

  // ─── Session helpers ─────────────────────────────
  function getToken() { return localStorage.getItem(TOKEN_KEY); }
  function getUser()  { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); }

  function setSession(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  // ─── Core fetch wrapper ──────────────────────────
  async function req(method, path, body) {
    const headers = { 'Content-Type': 'application/json' };
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    // Try to parse JSON even on error responses
    let data = {};
    try { data = await res.json(); } catch (_) {}

    if (res.status === 401) {
      clearSession();
      // Delegate to app.js — called after page load so the function exists
      if (typeof showLogin === 'function') showLogin();
      throw new Error(data.message || 'Session expired. Please log in again.');
    }

    if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
    return data;
  }

  // ─── Public API surface ──────────────────────────
  return {
    getToken, getUser, setSession, clearSession,

    // Auth
    login: (email, password) => req('POST', '/auth/login', { email, password }),
    me:    ()                 => req('GET',  '/auth/me'),

    // Dashboard
    summary:  () => req('GET', '/dashboard/summary'),
    category: () => req('GET', '/dashboard/category'),
    trends:   () => req('GET', '/dashboard/trends'),
    recent:   () => req('GET', '/dashboard/recent'),

    // Records
    listRecords:  (p = {}) => req('GET',    `/records?${new URLSearchParams(p)}`),
    getRecord:    (id)      => req('GET',    `/records/${id}`),
    createRecord: (d)       => req('POST',   '/records', d),
    updateRecord: (id, d)   => req('PUT',    `/records/${id}`, d),
    deleteRecord: (id)      => req('DELETE', `/records/${id}`),

    // Users
    listUsers:  (p = {}) => req('GET',    `/users?${new URLSearchParams(p)}`),
    createUser: (d)       => req('POST',   '/users', d),
    updateUser: (id, d)   => req('PATCH',  `/users/${id}`, d),
    deleteUser: (id)      => req('DELETE', `/users/${id}`),
  };
})();
