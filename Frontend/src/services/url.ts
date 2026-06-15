
// URL base del servidor backend
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
export const MEDIA_SERVER_URL = import.meta.env.VITE_API_BASE_URL ?? "";

/**
 * Resuelve un imagePath a una URL completa.
 * - Si ya es una URL absoluta (Cloudinary, https://, etc.), la retorna directo.
 * - Si es una ruta relativa, le prepende MEDIA_SERVER_URL.
 * - Si es null/undefined/vacío, retorna null.
 */
export const resolveImageUrl = (path: string | null | undefined): string | null => {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${MEDIA_SERVER_URL}${path}`;
};
