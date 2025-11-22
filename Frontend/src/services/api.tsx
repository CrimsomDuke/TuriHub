import axios from 'axios';
import { API_BASE_URL } from './url';

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use(
  (config) => {
    const rawToken = (localStorage.getItem('token') || '').trim();
    const effectiveRaw = rawToken ; 
    if (rawToken) {
      
    }

    if (effectiveRaw) {
      const token = effectiveRaw.startsWith('Bearer ') ? effectiveRaw : `Bearer ${effectiveRaw}`;
      config.headers = config.headers || {};
      config.headers.Authorization = token;
      
    } else {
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
    return response;
  },
  (error) => {
    if (error.response) {
    }
    return Promise.reject(error);
  }
);

export default api;