# Entidades del la Lógica de Negocio de TuriHub #

- ### User ###
User representa al cliente que usa TuriHub a través de una cuenta. Esta entidad incluye información personal, obtenida a través de los formularios de registro

- ### Guia ###
Guia representa a los profesionales que ofrecen sus servicios a través de TuriHub. Un usuario normal puede
convertirse en guia si cumple los requisitos de documentacion

- ### Administrador ###
Administrador representa a los empleados de TuriHub que gestionan la plataforma y supervisan las actividades de los usuarios y guias, manejo y moderacion de paquetes turisticos, y gestion de incidencias.

- ### Paquete ###
El paquete representa una oferta turistica creada por un guia. Incluye detalles como el destino, la duracion, el precio, las actividades incluidas, y las fechas disponibles.

- ### PaqueteParticipantes (Reserva) ###
Representa la reserva de un paquete turistico por parte de un usuario. Incluye detalles como el numero de participantes, la fecha de reserva, y el estado de la reserva.
Cada registro en esta entidad representa una reserva individual realizada por un usuario para un paquete turistico especifico. El campo "encargadoGrupoId" hace referencia al usuario que realizo la reserva y que sera el encargado del grupo durante la actividad.

- ### PaqueteFoto ###
Representa las fotos asociadas a un paquete turistico. Cada paquete puede tener multiples fotos para mostrar a los usuarios.

- ### GuiaFotoCarnet ###
Representa las fotos del carnet de identidad o licencia profesional de un guia. Estas fotos son necesarias para verificar la identidad y la legitimidad del guia. Un solo registro corresponde a un solo guia y contiene las fotos del frente y reverso del carnet.

- ### SolicitudCancelacionPaquete ###
Representa la solicitud de un guia para cancelar un paquete turistico. Incluye detalles como el motivo de la cancelacion, la fecha de la solicitud, y el estado de la solicitud.

- ### GuiaUserReview ###
Representa las reseñas que los usuarios dejan sobre los guias con los que han tenido experiencias. Incluye detalles como el comentario, y la fecha de la reseña.

- ### PaqueteUserReview ###
Representa las reseñas que los usuarios dejan sobre los paquetes turísticos en los que han participado. Incluye detalles como el comentario, la fecha de la reseña, y la calificación otorgada.

- ### Pais ###
Representa los paises disponibles en la plataforma.

- ### Ciudad ###
Representa las ciudades disponibles en la plataforma. 

- ### Localizacion ###
Representa las localizaciones especificas dentro de una ciudad. Cada localizacion esta asociada a una ciudad y puede incluir detalles como el nombre del lugar, la descripcion, y las coordenadas geograficas.

- ### TipoTurismo ###
Representa los diferentes tipos de turismo que se pueden ofrecer en la plataforma, como turismo de aventura, turismo cultural, turismo gastronómico, entre otros.

- ### EstadoPaquete ###
Representa los diferentes estados por los que puede pasar un paquete turístico, como disponible, reservado, cancelado, entre otros.

- ### Moneda ###
Representa las diferentes monedas que se pueden utilizar en la plataforma