import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Always send/receive HttpOnly auth_token cookies
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let inMemoryCsrfToken = '';
let sessionExpiredHandler = null;

export function setCsrfToken(token) {
  if (typeof token === 'string' && token.length > 0) {
    inMemoryCsrfToken = token;
  }
}

export function registerSessionExpiredHandler(handler) {
  sessionExpiredHandler = handler;
}

function readCookie(name) {
  if (typeof document === 'undefined') return '';
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=')[1]) : '';
}

export async function ensureCsrfToken() {
  if (inMemoryCsrfToken) return inMemoryCsrfToken;

  const cookieToken = readCookie('csrf_token');
  if (cookieToken) {
    inMemoryCsrfToken = cookieToken;
    return inMemoryCsrfToken;
  }

  const response = await api.get('/auth/csrf');
  const token = response.data?.csrfToken || '';
  setCsrfToken(token);
  return token;
}

const MUTATING_METHODS = new Set(['post', 'put', 'patch', 'delete']);

api.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();
  if (MUTATING_METHODS.has(method)) {
    const token =
      inMemoryCsrfToken || readCookie('csrf_token') || (await ensureCsrfToken());
    if (token) {
      config.headers['X-CSRF-Token'] = token;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    if (response.data?.csrfToken) {
      setCsrfToken(response.data.csrfToken);
    }
    return response;
  },
  (error) => {
    const status = error.response?.status;
    const code = error.response?.data?.code;
    const requestUrl = error.config?.url || '';

    const isAuthAttempt =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/register') ||
      requestUrl.includes('/auth/me');

    if (
      status === 401 &&
      !isAuthAttempt &&
      (code === 'TOKEN_EXPIRED' || code === 'NO_TOKEN' || code === 'INVALID_TOKEN')
    ) {
      if (typeof sessionExpiredHandler === 'function') {
        sessionExpiredHandler(
          code === 'TOKEN_EXPIRED'
            ? 'Your session has expired. Please sign in again.'
            : 'Please sign in to access that page.'
        );
      }
    }

    return Promise.reject(error);
  }
);

/**
 * Extracts a clear, user-friendly error message and field error map from Axios errors.
 */
export function parseApiError(err, fallback = 'Something went wrong. Please try again.') {
  if (!err?.response) {
    return {
      message:
        'Unable to connect to the authentication server. Please verify the backend is running.',
      fieldErrors: {},
      status: 0,
      code: 'NETWORK_ERROR',
    };
  }

  const { status, data } = err.response;
  return {
    message: data?.message || fallback,
    fieldErrors: data?.errors || {},
    status,
    code: data?.code || 'API_ERROR',
  };
}

export default api;
