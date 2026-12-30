const environmentBaseUrl = import.meta.env?.VITE_API_BASE_URL || 'http://localhost:8080/api';
const authBaseUrl = import.meta.env?.VITE_AUTH_API_BASE_URL || 'http://localhost:8080/api';

export const backendPresets = {
  spring: 'http://localhost:8081/api',
  node: 'http://localhost:3001/api',
  capstone: environmentBaseUrl,
};

let inMemoryAccessToken = null;

export function normalizeApiBaseUrl(value) {
  return String(value || '').trim().replace(/\/+$/, '');
}

export function getAccessToken() {
  if (typeof localStorage !== 'undefined') {
    try {
      return localStorage.getItem('talentnext.accessToken') || inMemoryAccessToken;
    } catch {
      return inMemoryAccessToken;
    }
  }
  return inMemoryAccessToken;
}

export function saveAccessToken(token) {
  inMemoryAccessToken = token;
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem('talentnext.accessToken', token);
    } catch {
      // The token remains available for this browser session in memory.
    }
  }
}

export function clearAccessToken() {
  inMemoryAccessToken = null;
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem('talentnext.accessToken');
    } catch {
      // Clearing the in-memory token still ends the current session.
    }
  }
}

export function getApiBaseUrl() {
  if (typeof localStorage !== 'undefined') {
    try {
      const saved = localStorage.getItem('talentnext.apiBaseUrl');
      if (saved) return normalizeApiBaseUrl(saved);
    } catch {
      // Storage can be disabled; the Vite environment setting remains usable.
    }
  }
  return normalizeApiBaseUrl(environmentBaseUrl);
}

export function saveApiBaseUrl(value) {
  const baseUrl = normalizeApiBaseUrl(value);
  if (!baseUrl) throw new Error('Enter a backend URL before saving.');
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('talentnext.apiBaseUrl', baseUrl);
  }
  return baseUrl;
}

export function normalizeStudents(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.content)) return payload.content;
  throw new Error('The backend returned an unexpected students response.');
}

async function request(baseUrl, path, options = {}, includeAuth = true) {
  let response;
  try {
    const token = includeAuth ? getAccessToken() : null;
    response = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });
  } catch (error) {
    throw new Error(`Could not reach ${baseUrl}. Check the selected backend and try again.`);
  }

  const text = response.status === 204 ? '' : await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }
  if (!response.ok) {
    const message = payload?.message || payload?.error || `HTTP ${response.status}`;
    throw new Error(`Backend request failed (${response.status}): ${message}`);
  }
  return payload;
}

export async function api(path, options = {}) {
  return request(getApiBaseUrl(), path, options);
}

export async function authenticate(username, password) {
  return request(normalizeApiBaseUrl(authBaseUrl), '/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  }, false);
}
