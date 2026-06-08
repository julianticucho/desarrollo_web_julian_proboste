# Tarea 3: Estadísticas y Comentarios

Para esta tercera tarea se incorporaron dos funcionalidades principales: la visualización de estadísticas mediante gráficos dinámicos y un sistema de comentarios asociados a las actividades. Ambas funcionalidades utilizan llamadas asíncronas desde el lado del cliente con la API Fetch de JavaScript.

## Decisiones de Implementación

Para la generación de gráficos se optó por utilizar Chart.js, una biblioteca JavaScript liviana y de código abierto que se distribuye a través de CDN. La elección responde a su simplicidad de uso, su buena documentación y a que no requiere dependencias adicionales. Cada gráfico se renderiza en un elemento `<canvas>` y obtiene los datos desde endpoints JSON del servidor mediante fetch. Se implementaron tres endpoints en Flask que realizan consultas agregadas a la base de datos: uno que agrupa miembros por fecha de registro, otro que agrupa actividades por tipo, y un tercero que cuenta actividades por comuna a través de un JOIN entre las tablas actividad, miembro y comuna. Toda la generación de gráficos ocurre en el lado del cliente.

En cuanto a la funcionalidad de comentarios, se agregó el modelo ORM `Comentario` en SQLAlchemy mapeando la nueva tabla con los campos nombre, texto, fecha y actividad_id. La interacción es asíncrona pues al cargar la página de detalle, se realiza una petición fetch a `GET /api/actividad/<id>/comentarios` para obtener y mostrar los comentarios existentes. Para agregar un nuevo comentario, el formulario incluye validación tanto en el cliente como en el servidor, y se envía mediante fetch POST a `/api/actividad/<id>/comentario`. Si la validación falla, se muestran los errores sin perder los datos ingresados en el formulario. Si es exitoso, se limpia el formulario y se recarga la lista de comentarios, todo sin recargar la página completa.

Finalmente, se aplicaron las mismas medidas de seguridad que en la tarea anterior: sanitización de entradas mediante `strip()` y validación de tipos en los parámetros de las rutas para prevenir inyecciones.
