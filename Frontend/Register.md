# PRD – Módulo de Registro (Frontend)

## 1. Objetivo
Habilitar el registro de nuevos usuarios desde la web con validación en cliente, manejo consistente de errores del backend y feedback claro al usuario, siguiendo las convenciones TuriHub (DTOs, `StandardResponse`, JWT).

## 2. Alcance
- **Solo Frontend.** No modificar backend ni configuraciones del servidor.
- Consumir API existente documentada en **Swagger/OpenAPI** (`/api/docs`).
- Cambios restringidos a **`/src`** (código) y **`/public`** (assets).

## 3. Suposiciones y dependencias
- Endpoint disponible: **POST `/api/auth/register`**.
- Contrato expuesto en `@docs/openapi.json` (si aplica).
- Cliente HTTP centralizado (**axios**) con **headers JSON** y **normalización de errores** (`errorMessage`).
- No requiere token JWT para registrarse (si lo requiriera, se ajustará el flujo).

## 4. Requisitos funcionales
**Formulario** con campos (DTO de creación):
- `firstName` (req), `lastName` (req), `email` (req), `username` (req), `password` (req), `phoneNumber` (req).

**Validaciones en cliente:**
- `email` con formato válido.
- `password` ≥ 8 caracteres (sugerencia: alfanumérico; si hay política, aplicarla).
- `username` sin espacios; 4–20 caracteres (ajustar si el backend impone otras reglas).
- `phoneNumber` con máscara/regex simple (mostrar formato esperado).

**Envío:** `POST /api/auth/register` con `Content-Type: application/json`.

**Estados UI:** `loading` (botón deshabilitado), `éxito`, `error` (inline por campo y/o alerta general).

**Post-acción:**
- Si respuesta **200/201**: mostrar feedback y **redirigir a `/login`**.
- Si el backend devuelve token en `data`, opción de **guardar y continuar** (configurable).

**Accesibilidad (A11y):**
- `label` por campo, `aria-invalid`, mensajes asociados a inputs.
- No persistir contraseñas en logs ni en almacenamiento local.

## 5. Requisitos no funcionales
- **TypeScript** estricto; componentes reutilizables.
- **Manejo homogéneo de errores** (usar `errorMessage` del backend si está presente).
- **Rendimiento**: una sola llamada por envío; sin re-renderizaciones innecesarias.
- **i18n-ready**: strings centralizados para facilitar traducción futura.
- **A11y**: navegable con teclado; foco gestionado en errores.

## 6. API / Contratos (resumen)

**Request**  
- **Método/URL:** `POST /api/auth/register`  
- **Headers:** `Content-Type: application/json`  
- **Body (JSON):**
```json
{
  "firstName": "string",
  "lastName": "string",
  "email": "user@example.com",
  "username": "string",
  "password": "S3gura#2025",
  "phoneNumber": "+59170000000"
}
```

**Response (exitoso) – StandardResponse**
```json
{
  "success": true,
  "errorMessage": null,
  "data": { "id": 1 }
}
```

**Response (error) – StandardResponse**
```json
{
  "success": false,
  "errorMessage": "email ya registrado",
  "data": null
}
```

**Códigos esperados:** `200/201` éxito, `400/422` validación, `409` conflicto (email/username), `415` tipo no soportado (si aplica).

> **Nota:** El frontend **siempre** muestra `errorMessage` si viene. Si no, usa mensaje genérico por código.

## 7. Flujo de usuario
1. Usuario abre **/register**.  
2. Completa campos; el botón **Registrar** se habilita si pasa validación básica.  
3. Clic en **Registrar** → estado **loading**.  
4. API responde:  
   - **200/201**: mensaje de éxito → redirección a **/login**.  
   - **400/422**: mostrar errores por campo y general.  
   - **409**: mostrar mensaje claro de duplicado.  
   - **Error de red**: mensaje genérico con opción de reintentar.

## 8. Restricciones
- **NO** tocar `/backend` ni contratos del servidor.
- Cambios **solo** en `/src` y assets públicos.
- No exponer secretos/tokens en URL ni en el DOM.
