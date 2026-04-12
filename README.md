# Proyecto Web DCC - Comunidad de Actividades

La página principal funciona como menú de navegación con botones para acceso rápido a las secciones principales: registro de miembros en pages/registro.html para inscribir nuevos usuarios y sus actividades, listado de miembros en pages/listado.html para ver la tabla con filtros y paginación, y estadísticas en pages/estadisticas.html para visualizar indicadores generales y gráficos de la comunidad.

La página de registro en pages/registro.html tiene un formulario dividido en dos fieldsets: datos del miembro y actividades. La validación se realiza completamente en JavaScript antes del envío del formulario, evitando recargas de página. Los campos obligatorios están marcados con asterisco para claridad. Para el tipo de miembro se usan radio buttons para selección única entre pregrado, posgrado, funcionario y académico. Se añadió un campo de "Tipo de Actividad" para categorizar las propuestas en artística, deportiva, tecnológica u otros.

Las reglas de validación específicas del formulario son: el nombre del miembro debe tener mínimo 3 caracteres y solo puede contener letras y espacios (incluyendo acentos y ñ); el email debe contener arroba y un dominio válido con punto; el teléfono debe cumplir el formato chileno aceptando 9 dígitos que comienzan con 9 o 12 dígitos con prefijo +569; tanto el tipo de miembro como el tipo de actividad son campos obligatorios que requieren selección.

Para las actividades, las reglas de validación son: el nombre de la actividad debe tener mínimo 3 caracteres; el tipo de actividad debe seleccionarse entre artística, deportiva, tecnológica u otros; la descripción es opcional pero si se llena debe tener mínimo 10 caracteres; los horarios deben incluir al menos un día de la semana (lunes a domingo) y formato de hora (ej: 18:00); debe seleccionarse al menos una foto o video; el enlace debe empezar con http:// o https:// y ser una URL válida.

La página de listado en pages/listado.html tiene búsqueda por nombre o email, filtrado por tipo de miembro, tabla con datos y enlaces a detalle, más controles de paginación. Los filtros permiten buscar rápidamente miembros específicos y la tabla muestra nombre, email, tipo y acción para ver detalles individuales. La página de detalle en pages/detalle.html muestra datos del miembro y sus actividades organizadas con tipo, horario, descripción, enlace y archivos adjuntos en contenedores img-container. Cada actividad tiene su propia tarjeta con toda la información relevante.

La página de estadísticas en pages/estadisticas.html muestra indicadores generales y gráficos de torta y barras con imágenes PNG. Los gráficos se muestran en contenedores img-container al ancho completo. La sección de miembros por tipo muestra distribución por pregrado, posgrado, funcionarios y académicos, mientras que la sección de actividades por tipo muestra cantidades por categoría.

## Estructura HTML de las Páginas

index.html:

```html
<nav>
  <a href="pages/registro.html">Registro</a>
  <a href="pages/listado.html">Listado</a>
  <a href="pages/estadisticas.html">Estadísticas</a>
</nav>
<h1>Bienvenido(a)</h1>
```

registro.html:

```html
<nav><a href="../index.html">Volver</a></nav>
<h1>Registro de Miembros</h1>
<form>
  <fieldset>
    Datos del Miembro
    <input id="nombre" required />
    <input id="email" required />
    <input id="telefono" required />
    <input type="radio" name="tipo" required />
  </fieldset>
  <fieldset>
    Actividades
    <input id="nombre_act" required />
    <input id="descripcion" required />
    <input id="horarios" required />
    <input type="radio" name="tipo_actividad" required />
    <input type="file" required />
    <input id="url" required />
  </fieldset>
  <button>Registrar</button>
</form>
```

listado.html:

```html
<nav><a href="../index.html">Volver</a></nav>
<h1>Listado de Miembros</h1>
<section>
  Filtros
  <input id="buscar" />
  <select id="filtro_tipo">
    <option>todos</option>
    <option>estudiante</option>
    <option>funcionario</option>
    <option>academico</option>
  </select>
  <button>Aplicar filtros</button>
</section>
<table>
  <thead>
    <tr>
      <th>Nombre</th>
      <th>Email</th>
      <th>Tipo</th>
      <th>Acción</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>nombre</td>
      <td>email</td>
      <td>tipo</td>
      <td><a href="detalle.html">Ver detalle</a></td>
    </tr>
  </tbody>
</table>
<div>Paginación: Anterior | Pág. 1 de N | Siguiente</div>
```

detalle.html:

```html
<nav><a href="listado.html">Volver al Listado</a></nav>
<h1>Detalle del Miembro</h1>
<section>
  Datos del miembro
  <p>Nombre: <strong>nombre</strong></p>
  <p>Email: <strong>email</strong></p>
  <p>Teléfono: <strong>telefono</strong></p>
  <p>Tipo: <strong>tipo</strong></p>
</section>
<section>
  Actividades Publicadas
  <ul>
    <li>
      <h3>nombre actividad</h3>
      <p>Tipo: <strong>tipo</strong></p>
      <p>Horario: <strong>horario</strong></p>
      <p>Descripción: <strong>descripcion</strong></p>
      <p>Enlace: <a href="url">url</a></p>
      <div class="img-container"><img src="imagen" /></div>
      <a href="archivo">[ Ver archivo ]</a>
    </li>
  </ul>
</section>
```

estadisticas.html:

```html
<nav><a href="../index.html">Volver</a></nav>
<h1>Estadísticas y Métricas</h1>
<section>
  Indicadores Generales
  <p>Total Miembros: 150</p>
  <p>Total Actividades: 234</p>
</section>
<section>
  Miembros por Tipo
  <ul>
    <li>Pregrado (30%)</li>
    <li>Posgrado (30%)</li>
    <li>Funcionarios (25%)</li>
    <li>Académicos (15%)</li>
  </ul>
  <div class="img-container"><img src="img/grafico_torta_miembros.png" /></div>
</section>
<section>
  Actividades por Tipo
  <ul>
    <li>Deportivas (45)</li>
    <li>Artísticas (30)</li>
    <li>Tecnológicas (15)</li>
    <li>Otras (44)</li>
  </ul>
  <div class="img-container">
    <img src="img/grafico_barras_actividades.png" />
  </div>
</section>
```
