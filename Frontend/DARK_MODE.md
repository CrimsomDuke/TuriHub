# Modo Oscuro - TuriHub

## 🌓 Implementación

El modo oscuro se ha implementado usando:

- **CSS Variables** para colores dinámicos
- **React Context** para gestión de estado global
- **localStorage** para persistencia
- **Detección automática** de preferencia del sistema

## 📁 Archivos Clave

### 1. Contexto de Tema
**`src/context/ThemeContext.tsx`**
- Proveedor de tema para toda la aplicación
- Hook `useTheme()` para acceder al tema actual
- Auto-detección de preferencia del sistema
- Persistencia en localStorage

### 2. Componente Toggle
**`src/components/ThemeToggle.tsx`**
- Botón de cambio de tema en el Header
- Iconos animados (sol/luna)
- Integrado en la barra de navegación

### 3. Variables CSS
**`src/index.css`**
- Variables CSS personalizadas para cada tema
- Aplicadas mediante `data-theme="light|dark"` en el `<html>`

## 🎨 Variables de Tema

### Tema Claro
```css
--bg-primary: #ffffff
--bg-secondary: #f9fafb
--bg-tertiary: #f3f4f6
--text-primary: #111827
--text-secondary: #6b7280
--card-bg: #ffffff
--border-color: #e5e7eb
```

### Tema Oscuro
```css
--bg-primary: #0f172a
--bg-secondary: #1e293b
--bg-tertiary: #334155
--text-primary: #f1f5f9
--text-secondary: #cbd5e1
--card-bg: #1e293b
--border-color: #334155
```

## 🔧 Uso en Componentes

### Acceder al tema actual
```tsx
import { useTheme } from '../context/ThemeContext';

function MiComponente() {
  const { theme, toggleTheme } = useTheme();
  
  return (
    <button onClick={toggleTheme}>
      Modo: {theme}
    </button>
  );
}
```

### Usar variables CSS
```css
.mi-elemento {
  background: var(--bg-primary);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
  transition: background-color 0.3s ease, color 0.3s ease;
}
```

## ✅ Componentes Actualizados

Los siguientes componentes ya están adaptados al modo oscuro:

- ✅ Header
- ✅ Footer
- ✅ Home (página principal)
- ✅ PackageCard (tarjetas de paquetes)
- ✅ Pagination
- ✅ Chatbot
- ✅ Filtros avanzados

## 🚀 Próximos Pasos

Para adaptar más componentes al modo oscuro:

1. Reemplazar colores hardcodeados con variables CSS:
   ```css
   /* ❌ Antes */
   background: #ffffff;
   color: #000000;
   
   /* ✅ Después */
   background: var(--card-bg);
   color: var(--text-primary);
   ```

2. Agregar transiciones suaves:
   ```css
   transition: background-color 0.3s ease, color 0.3s ease;
   ```

3. Usar las variables definidas en `index.css`

## 📝 Notas

- El tema se guarda automáticamente en localStorage
- Si no hay tema guardado, usa la preferencia del sistema
- El cambio de tema es instantáneo en toda la aplicación
- Las transiciones CSS hacen el cambio suave y agradable
