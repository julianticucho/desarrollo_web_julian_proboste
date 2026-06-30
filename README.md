# Tarea 4: Buscador y Evaluaci&oacute;n de Actividades

**Importante:** El proyecto Spring Boot est&aacute; dentro de la carpeta `tarea4/`. Para ejecutarlo: `cd tarea4 && ./mvnw spring-boot:run`.

## Decisiones de Implementaci&oacute;n

El proyecto se migr&oacute; de Flask a Spring Boot con Java 21 y JPA. Se mantuvo la misma base de datos MySQL de tareas anteriores. Las entidades JPA se conectan directamente con las tablas de la base de datos, y los repositorios permiten leer y escribir datos sin escribir SQL manualmente. Para enviar datos al frontend se usan DTOs, que son objetos que solo contienen la informaci&oacute;n necesaria y ocultan datos internos como IDs de tablas o relaciones.

Para el buscador, el backend tiene un endpoint `GET /api/actividades/buscar?q=...` que busca actividades cuyo nombre, descripci&oacute;n o comuna contengan el texto escrito. Del lado del cliente, cuando el usuario escribe 3 caracteres se dispara una llamada fetch despu&eacute;s de 300ms para evitar buscar en cada tecla. Los resultados se muestran en una tabla y el texto buscado aparece resaltado en amarillo.

Para la evaluaci&oacute;n, se cre&oacute; la tabla `nota` en la base de datos. Cada actividad tiene un bot&oacute;n "Evaluar" que despliega un selector del 1 al 7. Al confirmar, se env&iacute;a la nota al backend mediante fetch POST, el servidor la valida, la guarda en la base de datos y calcula el nuevo promedio. La interfaz se actualiza autom&aacute;ticamente con el nuevo promedio sin recargar la p&aacute;gina.

Las validaciones se aplicaron tanto en el cliente como en el servidor. El selector solo permite elegir valores del 1 al 7. El servidor rechaza notas fuera de ese rango o actividades que no existen, respondiendo con HTTP 400 y un mensaje de error.
