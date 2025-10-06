PRD – Módulo de Login (Frontend)
1. Objetivo
Permitir que los usuarios existentes inicien sesión en la plataforma TuriHub de forma segura, proporcionando un feedback claro en caso de éxito o error y consumiendo el API de autenticación del backend.

2. Alcance
Solo Frontend. No se realizarán modificaciones en el backend.
Consumir el endpoint de API existente: POST /api/auth/login.
Los cambios se restringirán al directorio /src del frontend.
3. Suposiciones y dependencias
El endpoint de backend POST /api/auth/login está disponible y funcionando.
El proyecto utiliza react-router-dom para la navegación entre páginas.
Se utiliza vite como herramienta de construcción, con un proxy configurado para redirigir las peticiones de /api al servidor de backend.
4. Requisitos funcionales
Formulario de Login: Debe contener los siguientes campos:
username (requerido).
password (requerido).
Envío de datos:
Al enviar el formulario, se debe realizar una petición POST a /api/auth/login.
El cuerpo de la petición debe ser un JSON con las credenciales: { "username": "...", "password": "..." }.
Manejo de estados y feedback al usuario:
Error: Si la autenticación falla (respuesta no exitosa o error de red), se debe mostrar un mensaje de error claro y descriptivo en una alerta.
Éxito: Si la autenticación es exitosa, se debe imprimir el token JWT recibido en la consola del navegador.
Navegación:
Debe existir un enlace visible ("Sign up") que redirija al usuario a la página de registro (/register).
5. Requisitos no funcionales
TypeScript: El componente debe estar escrito en TypeScript con tipos estrictos.
Manejo de errores: El componente debe ser capaz de interpretar la respuesta de error del backend (un JSON con una propiedad error) y mostrarla al usuario.
Rendimiento: Se debe realizar una única llamada a la API por cada intento de login.
6. API / Contratos (resumen)
Petición (Request)

Método/URL: POST /api/auth/login
Headers: Content-Type: application/json
Cuerpo (Body JSON):
json
{
  "username": "string",
  "password": "string"
}
Respuesta Exitosa (Success Response)

Código: 200 OK
Cuerpo (Body JSON):
json
{
  "token": "jwt.token.string"
}
Respuesta de Error (Error Response)

Código: 400 Bad Request / 401 Unauthorized u otros.
Cuerpo (Body JSON):
json
{
  "error": "Mensaje de error descriptivo"
}
7. Flujo de usuario
El usuario navega a la ruta /login.
El usuario introduce su username y password.
El usuario hace clic en el botón "Login".
La aplicación envía las credenciales al backend.
Caso de éxito: La API responde con un token. El token se muestra en la consola.
Caso de error: La API responde con un error. Se muestra un mensaje de alerta en la parte superior del formulario con la razón del fallo.