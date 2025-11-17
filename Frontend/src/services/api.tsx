import axios from 'axios';

// Usar ruta relativa para que Vite proxy maneje la redirección
const API_URL = '/api/';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use(
  (config) => {
    const rawToken = (localStorage.getItem('token') || '').trim();
    const effectiveRaw = rawToken ; 

    if (effectiveRaw) {
      const token = effectiveRaw.startsWith('Bearer ') ? effectiveRaw : `Bearer ${effectiveRaw}`;
      config.headers = config.headers || {};
      config.headers.Authorization = token;
      console.log('Authorization header set:', token.substring(0, 30) + '...');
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
  (response) => response,
  (error) => Promise.reject(error)
);

export default api;