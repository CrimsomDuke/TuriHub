
# Ciclo de Vida de la Entidad de Paquete #

### Creacion ###
La creacion de un Paquete involucra 2 entidades:  
1. Paquete (Todo los datos planos del paquete, que se refleja en models/paquetes/Paquete.java)
2. PaqueteFoto (Que representa las N fotos que puede tener un paquete para su display, se encuentra en models/media/PaqueteFoto.java)

El Usuario deberá llenar los datos de un formulario tipo Multipart-Form, que recibirá todos los datos vinculados a Paquete y todas las fotos (jpg, png o webp) que se usarán para PaqueteFoto

Para procesar este registro compuesto de 2 partes (Datos del paquete y fotos del paquete) se necesitan 2 services:

- FileService que servirá para guardar las imagenes en una la carpeta media_storage, cuya ruta está especificada en application.properties

- PaqueteFotoService  
Que usará FileService para guardar los archivos en la ruta especificada y crear los registros en la base datos

- PaqueteService que registrará todos los datos de la entidad Paquete y que llamará a PaqueteFotoService para guardar las fotos.  
Todo el proceso de PaqueteService debe ser de manera transaccional. Esto quiere decir que Si una operación falla, todas las operaciones se revierten.

Sería conveniente tener una especie de "Command" (patron de diseño) para todo este proceso y asegurar la integridad.

Las convenciones de la API están descritas en los otros documentos .md (Markdown) para servir de orientacion complementaria de esta.