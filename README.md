# Tarea 4: Buscador y Evaluaci&oacute;n de Actividades

**Importante:** El proyecto Spring Boot se encuentra dentro de la carpeta `tarea4/`. Para ejecutarlo: `cd tarea4 && ./mvnw spring-boot:run`.

Para esta cuarta tarea se migr&oacute; la aplicaci&oacute;n desde Flask a Spring Boot con Java 21 y JPA, y se incorporaron dos funcionalidades principales: un buscador de actividades con sugerencias autom&aacute;ticas y un sistema de evaluaci&oacute;n (notas) para las actividades. Ambas funcionalidades utilizan llamadas as&iacute;ncronas desde el lado del cliente con la API Fetch de JavaScript.

## Decisiones de Implementaci&oacute;n

Para la migraci&oacute;n a Spring Boot se opt&oacute; por mantener la misma base de datos MySQL utilizada en las tareas anteriores, configurando Hibernate con `ddl-auto=validate` para evitar modificaciones no deseadas en el esquema existente. Las entidades JPA se mapearon con `FetchType.LAZY` y `@JsonIgnore` en las colecciones para evitar problemas de serializaci&oacute;n c&iacute;clica. Se utilizaron DTOs para las respuestas JSON del buscador, separando la representaci&oacute;n interna de los datos de su formato de entrega al cliente.

En cuanto al buscador de actividades, se implement&oacute; un endpoint `GET /api/actividades/buscar?q=...` que ejecuta una consulta JPQL con JOIN entre las tablas actividad, miembro y comuna, permitiendo buscar coincidencias en el nombre de la actividad, su descripci&oacute;n o el nombre de la comuna del miembro. Del lado del cliente, se utiliza un listener sobre el input que detecta cuando el usuario ha escrito al menos 3 caracteres y dispara la b&uacute;squeda autom&aacute;ticamente con un debounce de 300ms para evitar llamadas innecesarias. Los resultados se renderizan din&aacute;micamente en una tabla y el texto coincidente se destaca mediante la etiqueta `<mark>`.

Para la funcionalidad de evaluaci&oacute;n, se cre&oacute; la tabla `nota` en la base de datos con los campos id, actividad_id y nota. Al hacer clic en "Evaluar" se despliega un selector con valores del 1 al 7, y al confirmar se env&iacute;a una petici&oacute;n `POST /api/actividades/{id}/nota` con la nota en formato JSON. El servidor valida que la nota sea un entero entre 1 y 7 y que la actividad exista, luego persiste la nota y devuelve el nuevo promedio calculado mediante una consulta `AVG()` en JPA. En el cliente, se actualiza la celda correspondiente con el nuevo promedio sin recargar la p&aacute;gina.

Finalmente, se aplicaron validaciones tanto en el cliente como en el servidor: el selector limita las opciones a valores enteros entre 1 y 7, y el servidor rechaza peticiones con valores fuera de rango o con actividades inexistentes mediante respuestas HTTP 400 con mensajes descriptivos. Para la b&uacute;squeda, tambi&eacute;n se valida que el par&aacute;metro tenga al menos 3 caracteres antes de ejecutar la consulta.
