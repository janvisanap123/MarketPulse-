import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const SAFE_METHODS = new Set(['get', 'head', 'options']);

// Stored strictly in JS memory (never localStorage or sessionStorage)
let inMemoryCsrfToken = null;
let csrfFetchPromise = null;

export const setCsrfToken = (token) => {
  inMemoryCsrfToken = token || null;
};

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

export const ensureCsrfToken = async (forceRefresh = false) => {
  if (inMemoryCsrfToken && !forceRefresh) {
    return inMemoryCsrfToken;
  }
  if (!csrfFetchPromise || forceRefresh) {
    csrfFetchPromise = axios
      .get(`${API_BASE_URL}/auth/csrf-token`, { withCredentials: true })
      .then((response) => {
        inMemoryCsrfToken = response.data?.csrfToken || null;
        return inMemoryCsrfToken;
      })
      .finally(() => {
        csrfFetchPromise = null;
      });
  }
  return csrfFetchPromise;
};

api.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();
  if (!SAFE_METHODS.has(method)) {
    const token = await ensureCsrfToken();
    if (token) {
      config.headers['X-CSRF-Token'] = token;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const message = error.response?.data?.message || '';

    // Refresh CSRF token once if server reports missing/stale CSRF cookie
    if (
      status === 403 &&
      message.toLowerCase().includes('csrf') &&
      originalRequest &&
      !originalRequest._csrfRetried
    ) {
      originalRequest._csrfRetried = true;
      const freshToken = await ensureCsrfToken(true);
      if (freshToken) {
        originalRequest.headers['X-CSRF-Token'] = freshToken;
      }
      return api(originalRequest);
    }

    return Promise.reject(error);
  }
);

export const extractApiError = (error, fallbackMessage = 'Something went wrong. Please try again.') => {
  if (!error.response) {
    return {
      message: 'Unable to reach the server. Check your connection and try again.',
      fieldErrors: {},
      status: 0,
    };
  }

  return {
    message: error.response.data?.message || fallbackMessage,
    fieldErrors: error.response.data?.errors || {},
    status: error.response.status,
  };
};
