import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

/**
 * Hook para validar autenticación mediante token en localStorage.
 * Redirige a /login si no hay token y se intenta acceder a rutas protegidas.
 */
export function useAuth() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const currentPath = location.pathname;

    // Rutas públicas que no requieren autenticación
    const publicRoutes = ['/login', '/register', '/'];

    // Si no hay token y la ruta actual no es pública, redirigir a login
    if (!token && !publicRoutes.includes(currentPath)) {
      console.log('No hay token. Redirigiendo a login...');
      navigate('/login', { replace: true });
    }
  }, [navigate, location]);

  return {
    isAuthenticated: !!localStorage.getItem('token'),
    token: localStorage.getItem('token'),
  };
}
