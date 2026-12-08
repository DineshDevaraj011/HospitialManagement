import axios from 'axios';

const DEFAULT_API_URL = 'https://hospitialmanagement-1.onrender.com';
const apiBase = (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/+$/, '');

const api = axios.create({
  baseURL: `${apiBase}/api`,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hms_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
