# TuriHub v1 (MVP) - Descripción General del Proyecto

**Miembros:** Sebastian Rengel, Bruno Cerusoli, Freddy Espinosa  

**Autor del documento:** Sebastian Rengel  

**Versión:** v1 (MVP)

## Visión General
TuriHub es una plataforma turística que conecta a viajeros con guías turísticos a través de paquetes de experiencias turísticas. La aplicación cuenta con tres roles de usuario distintos con diferentes capacidades y niveles de acceso.

## Roles de Usuario y Autenticación

### Modo Invitado
- Explorar la plataforma sin autenticación
- Ver los paquetes turísticos disponibles
- Se requiere registro para comprar paquetes

### Requisitos de Registro
**Usuarios Normales:**
- Datos personales: CI, nombre, apellidos, dirección, número de teléfono, email, fecha de nacimiento

**Guías Turísticos:**
- Foto de anverso y reverso de la CI (posibilidad de solicitar otros documentos posteriormente)
- Capacidad para ofrecer servicios en la plataforma

## Funcionalidades de Vista de Usuario

### Descubrimiento de Paquetes
- **Recomendaciones Personalizadas:** Basadas en la ubicación del usuario (preferiblemente mediante GPS del dispositivo)
- **Filtros Avanzados:** País, Ciudad, Localidad, Tipo de Turismo, Guía Turístico, Más comprados, Mejores reseñas, Rango de precios, Fechas de inicio/fin

### Detalles del Paquete
- Información completa del paquete incluyendo todos los criterios de filtro
- Fotos y descripción detallada (3000 caracteres)
- Reseñas de participantes anteriores
- Información de contacto para comunicación directa (enlaces a redes sociales, WhatsApp, etc.)
- Contador de participantes mostrando capacidad actual vs. máxima

### Perfiles de Guías
- Información personal: Nombre, fecha de incorporación, descripción detallada (2000 caracteres)
- Reseñas de usuarios que participaron en sus paquetes

### Panel de Usuario
- Ver todos los paquetes turísticos (activos y terminados, mostrando primero los activos)
- **Funcionalidad QR para Paquetes Activos:**
  - Contiene: Nombre del participante, localización del paquete, fechas de inicio/fin
  - Propósito: Verificación de identidad y participación por parte del guía

### Compra y Pago
- Compras grupales permitidas (1 usuario puede comprar para varios participantes siempre y cuando no exceda la capacidad máxima del paquete y registre los datos de todos los participantes)
- Integración con pasarelas de pago (Stripe, PayPal, Payoneer)
- Registro de participación del usuario tras pago exitoso

## Funcionalidades de Vista de Guía

### Gestión de Paquetes
- Administrar paquetes turísticos existentes
- Crear nuevos paquetes con todos los datos de la vista de usuario
- Establecer precio en USD
- Agregar fotos a los paquetes

### Sistema de Cancelación
- Los guías pueden solicitar cancelación con motivo detallado
- **Cancelación Automática:** Si el paquete no tiene NINGÚN participante
- **Con Participantes:** Solicitud queda "EN ESPERA" y paquete se marca como "PAUSADO"
- Requiere aprobación/rechazo por ADMINISTRADOR
- Estados resultantes: CANCELADO (si se aprueba) o ACTIVO (si se rechaza)

## Funcionalidades de Vista de Administrador

### Gestión de Plataforma
- Cambiar estados de los paquetes turísticos
- Ver y aceptar/rechazar solicitudes de cancelación
- Modificar detalles de los paquetes turísticos
- Remover participantes de paquetes turísticos

## Flujos de Estado de Paquetes
- **ACTIVO:** Paquete disponible para compras
- **PAUSADO:** Bloqueado para nuevas compras (pendiente de revisión)
- **CANCELADO:** Paquete eliminado del sistema
- **FINALIZADO:** Paquete completado según fechas establecidas