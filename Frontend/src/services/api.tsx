import axios from 'axios';

const API_URL = 'http://localhost:5000/'; // Cambiado a puerto 5000 según tu backend

const api = axios.create({
    baseURL: API_URL,
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token') || "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJwcnVlYmEwMDEiLCJpYXQiOjE3NjI2NjE0MjcsImV4cCI6MTc2MjY2MVc4N30.2ZyqC8ny11YGZNHQQV7sg8NpvypsUXvmqf5RJfkk-_s";
        if (token) {
            config.headers.Authorization = `Bearer ${token}`; // Cambiado a Bearer
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export const getCurrentUser = async () => {
    try {
        const response = await api.get('/api/users/me'); // Endpoint para obtener usuario actual
        return response.data;
    } catch (error) {
        console.error('Error obteniendo usuario:', error);
        throw error;
    }
};

export default api;