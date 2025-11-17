import axios from 'axios';
import { API_BASE_URL } from './urls';

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use(
  (config) => {
    const rawToken = (localStorage.getItem('token') || '').trim();
    const effectiveRaw = rawToken ; 

    console.log('[api.interceptor] Request to:', config.url);
    console.log('[api.interceptor] Token exists:', !!rawToken);
    if (rawToken) {
      console.log('[api.interceptor] Token preview:', rawToken.substring(0, 30) + '...');
    }

    if (effectiveRaw) {
      const token = effectiveRaw.startsWith('Bearer ') ? effectiveRaw : `Bearer ${effectiveRaw}`;
      config.headers = config.headers || {};
      config.headers.Authorization = token;
      console.log('[api.interceptor] Authorization header set:', token.substring(0, 30) + '...');
    } else {
      console.warn('[api.interceptor] No token found in localStorage');
    }

    if (config.data instanceof FormData && config.headers) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (config.headers as any)['Content-Type'];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => {
    console.log('[api.interceptor] Response success:', response.status, 'for', response.config.url);
    return response;
  },
  (error) => {
    console.error('[api.interceptor] Response error:', error.response?.status, 'for', error.config?.url);
    if (error.response) {
      console.error('[api.interceptor] Error data:', error.response.data);
      console.error('[api.interceptor] Error headers:', error.response.headers);
    }
    return Promise.reject(error);
  }
);

export default api;