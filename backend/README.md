

# Guia convenciones TuriHub API

##### Author: Sebastian Rengel #####

##  ** Datos básicos **
+ La API esta estructurada como una REST API, siguiendo las convenciones de diseño RESTful. A continuación se describen las principales convenciones y prácticas recomendadas para el desarrollo y uso de la API.
+ La seguridad de la API se maneja mediante JWT (JSON Web Tokens) para autenticar y autorizar a los usuarios.
+ Se documenta la API usando Swagger/OpenAPI, accesible en **/api/docs**
+ Se sigue un flujo de: Repository -> Service -> Controller

### Configuraciones ###
La configuracion de la APi se encuentra en el archivo application.properties,
otras configuraciones importantes para el funcionamiento se encuentran
en la carpeta Configurations.

### DTOs ###
Los DTOs (Data Transfer Objects) se encuentran en la carpeta dto.
Estos objetos se utilizan para transferir datos entre diferentes capas de la aplicación.
Por conveniencia de quien vaya usar la API. Existen 2 Tipos
de DTOs: DTOs **normales** (reflejan la estructura de la entidad) y
DTOs de **creación/actualizacion** (usados para crear nuevas entidades, no tienen modelos complejos anidades)  
Todas las entidades deben tener sus respectivos DTOs para sus respectivas operaciones (e.g Paquete -> PaqueteDTO, PaqueteCreateUpdateDTO)

### Datos de localizacion ###
Los datos de localizacion se manejan con 2 atributos: latitude y longitude.
Se almacenan como tipo String

### Manejo de errores ###
El manejo de errores se realiza mediante excepciones personalizadas y controladores de excepciones globales
que se capturan **UNICAMENTE** en los controllers

### Respuestas de la API ###
La mayoria de endpoints devuelven
un tipos de respuestas estandarizadas.
Las responses que involucren entidades definidas, deben
usar OBLIGATORIAMENTE uno de estos formatos.  
Las clases de StandardResponse y PagedResponse se encuentras en la carpeta "backend/.../dtos/pojos"
y como contenido siempre devuelven DTOs, nunca entidades planas.

#### StandardResponse: ####
Para respuestas que devuelven un solo objeto
```json
{
  "success": true,
  "errorMessage": "string",
  "data": {
    "id": 0,
    "nombre": "string"
  }
}
```

#### PaginatedResponse: ####
Para respuestas que devuelven listas paginadas
```json
{
  "content": [
    {
      "id": 0,
      "nombre": "string"
    }
  ],
  "pageNumber": 0,
  "pageSize": 10,
  "totalElements": 1,
  "totalPages": 1,
  "last": false,
  "errorMessage": null,
  "success": true
}
```

### Posibles problemas comunes ###
- **Mapping de Modelos a DTOs o viceversa**: Utilizar ModelMapper es lo ideal, 
   pero hay determinado tipo de configraciones que no lo permiten funcionar
    correctamente, en esos casos se debe hacer el mapeo manualmente.
    **(Revisar los mapeos manuales existentes en algunos DTOs o en Services)**


## Ejemplo de un buen DTO  ##

Cuenta con 3 cosas importantes:
1. Anotaciones de Lombok (Data, NoArgsConstructor)  para evitar codigo boilerplate.  
2. Atributos necesarios para la creacion/actualizacion de la entidad
3. Metodos estaticos para mapear de entidad a DTO y viceversa
```java
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LocalizacionCreateUpdateDTO {
    private String nombre;
    private String latitud;
    private String longitud;
    private Long ciudadId;

    public static LocalizacionCreateUpdateDTO map(Localizacion localizacion){
        LocalizacionCreateUpdateDTO dto = new LocalizacionCreateUpdateDTO();
        dto.setNombre(localizacion.getNombre());
        dto.setLatitud(localizacion.getLatitud());
        dto.setLongitud(localizacion.getLongitud());
        dto.setCiudadId(localizacion.getCiudad().getId());
        return dto;
    }

    public static Localizacion map(LocalizacionCreateUpdateDTO dto){
        Localizacion localizacion = new Localizacion();
        localizacion.setNombre(dto.getNombre());
        localizacion.setLatitud(dto.getLatitud());
        localizacion.setLongitud(dto.getLongitud());
        return localizacion;
    }
}


```