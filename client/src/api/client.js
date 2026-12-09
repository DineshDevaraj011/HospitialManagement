import axios from 'axios';

const isLocalhost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const DEFAULT_API_URL = isLocalhost
  ? 'http://localhost:5050'
  : 'https://hospitialmanagement-3.onrender.com';

const apiBase = (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/+$/, '');

const api = axios.create({
  baseURL: isLocalhost ? `${DEFAULT_API_URL}/api` : `${apiBase}/api`,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hms_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
