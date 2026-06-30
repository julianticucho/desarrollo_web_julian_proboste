let timeoutId = null;
var actividadesCache = [];

document.addEventListener("DOMContentLoaded", function () {
    const input = document.getElementById("buscador");
    
    // cada vez que el usuario presiona una tecla, borre,
    // o pegue un texto, este bloque de codigo se va a ejecutar
    input.addEventListener("input", function () {
        clearTimeout(timeoutId);
        
        // se captura en q el texto que está escrito en la caja y le
        // borra los espacios vacios que tenga al principio o final,
        // si el texto tiene menos de 3 letras se limpian los resultados
        const q = this.value.trim();
        if (q.length < 3) {
            document.getElementById("resultados").innerHTML = "";
            return;
        }

        // si el usuario escribio 3 letras o mas se enciende un cronómetro
        // de 300ms, si este llega a cero se ejecuta la funcion buscar(q)
        timeoutId = setTimeout(function () {
            buscar(q);
        }, 300);
    });
});

function buscar(q) {
    // se realiza una solicitud HTTP GET para obtener las actividades
    // correspondientes al input q y el resultado se convierte a json
    fetch("/api/actividades/buscar?q=" + encodeURIComponent(q))
        .then(function (r) { return r.json(); })
        
        // se guarda la lista de actividades devuelta por java 
        // en una variable global, si la lista viene vacia inyectamos
        // el msj correspondiente, si no dibujamos la tabla fila por fila
        .then(function (data) {
            actividadesCache = data;
            var div = document.getElementById("resultados");
            if (data.length === 0) {
                div.innerHTML = '<p class="sin-resultados">No se encontraron actividades para "<strong>' + escapeHtml(q) + '</strong>".</p>';
                return;
            }
            var html = '<h3>Resultados (' + data.length + ')</h3>';
            html += '<table><thead><tr>' +
                '<th>Miembro</th><th>D&iacute;a</th><th>Tipo</th><th>Comuna</th>' +
                '<th>Nombre</th><th>Descripci&oacute;n</th><th>Nota</th><th></th>' +
                '</tr></thead><tbody>';
            data.forEach(function (act) {
                html += '<tr>' +
                    '<td>' + highlight(act.nombreMiembro, q) + '</td>' +
                    '<td>' + act.dia + '</td>' +
                    '<td>' + act.tipo + '</td>' +
                    '<td>' + highlight(act.comuna, q) + '</td>' +
                    '<td>' + highlight(act.nombreActividad, q) + '</td>' +
                    '<td>' + highlight(act.descripcion || "", q) + '</td>' +
                    '<td class="nota-cell" data-id="' + act.id + '">' + act.nota + '</td>' +
                    '<td><button class="btn btn-evaluar" data-id="' + act.id + '">Evaluar</button></td>' +
                    '</tr>';
            });
            html += '</tbody></table>';
            div.innerHTML = html;

            // una vez que la tabla se inyectó, se activan los botones de evaluar
            // cuando el usuario hace click el boton mira su propio atributo data-id
            // para ver que actividad representa, y llama a la funcion mostrarSelector(id)
            // para abrir el menu del 1 al 7
            document.querySelectorAll(".btn-evaluar").forEach(function (btn) {
                btn.addEventListener("click", function () {
                    var id = this.getAttribute("data-id");
                    mostrarSelectorNota(id);
                });
            });
        })

        // si el fetch falla, el bloque catch atrapa ese error para
        // evitar que la aplicacion de congele y se muestra un error
        // de conexión
        .catch(function () {
            document.getElementById("resultados").innerHTML =
                '<p class="sin-resultados">Error al conectar con el servidor.</p>';
        });
}

// funcion para borrar temporalmente la nota estática de 
// una actividad con ActividadID y meter
// en ese mismo espacio un menú desplegable para que el 
// usuario pueda elegir una nota del 1 al 7
function mostrarSelectorNota(actividadId) {

    // se busca la celda de nota de la actividad correspondiente
    // si no se encuentra, se retorna
    var container = document.querySelector('.nota-cell[data-id="' + actividadId + '"]');
    if (!container) return;

    // se crea un bloque html y se rellena ese bloque 
    // con select con las opciones del 1 al 7
    var selector = document.createElement("div");
    selector.className = "selector-nota";
    selector.innerHTML =
        '<label>Nota (1-7):</label>' +
        '<select class="nota-select">' +
        '<option value="">Seleccionar</option>' +
        '<option value="1">1</option>' +
        '<option value="2">2</option>' +
        '<option value="3">3</option>' +
        '<option value="4">4</option>' +
        '<option value="5">5</option>' +
        '<option value="6">6</option>' +
        '<option value="7">7</option>' +
        '</select>' +
        '<button class="btn btn-confirmar">Confirmar</button>' +
        '<button class="btn btn-cancelar">Cancelar</button>';

    // se borra la nota antigua y inserta el selector
    container.innerHTML = "";
    container.appendChild(selector);

    // cuando se haga click en el boton de confirmar, se
    // busca en el menu desplegable, se lee la opcion que
    // se eligió, se valida, y se llama a la función
    // enviarNota(actividadId, nota, container)
    selector.querySelector(".btn-confirmar").addEventListener("click", function () {
        var select = selector.querySelector(".nota-select");
        var nota = parseInt(select.value, 10);
        if (!nota || nota < 1 || nota > 7) {
            alert("Debe seleccionar una nota entre 1 y 7.");
            return;
        }
        enviarNota(actividadId, nota, container);
    });

    // cuando se hace click en el boton de cancelar, se
    // busca dentro de la variable global y se restaura
    // la nota original, si no tenia nota dibuja un "-"
    selector.querySelector(".btn-cancelar").addEventListener("click", function () {
        var actividad = actividadesCache.find(function (a) { return a.id === actividadId; });
        container.innerHTML = actividad ? actividad.nota : "-";
    });
}

// función que toma la nota que el usuario seleccionó,
// la mete en un json, y hace una solicitud POST hacia
// el endpoint dinámico de notas definido en el controlador
function enviarNota(actividadId, nota, container) {
    fetch("/api/actividades/" + actividadId + "/nota", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nota: nota })
    })
        // una vez que java recibe la nota, la guarda en la
        // db, calcula el nuevo promedio, y devuelve un objeto
        // NotaResponse en formato json, si la operacion fue
        // exitosa, quita el menú desplegable, dibuja el nuevo
        // promedio, y actualiza el cache de actividades
        .then(function (r) { return r.json(); })
        .then(function (data) {
            if (data.success) {
                container.innerHTML = data.nuevaNota;
                var actividad = actividadesCache.find(function (a) { return a.id === actividadId; });
                if (actividad) actividad.nota = data.nuevaNota;
            } else {
                alert(data.error || "Error al guardar la nota.");
                container.innerHTML = "-";
            }
        })
        .catch(function () {
            alert("Error de conexi&oacute;n con el servidor.");
            container.innerHTML = "-";
        });
}

// funcion auxiliar para que cuando el usuario busque un palabra
// esa palabra aparezca resaltada en amarillo dentro de la tabla
function highlight(texto, patron) {
    if (!texto || !patron) return texto || "";
    var regex = new RegExp("(" + patron.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi");
    return texto.replace(regex, "<mark>$1</mark>");
}

// funcion auxiliar para proteger aplicacion de una
// inyección de código 
function escapeHtml(str) {
    var div = document.createElement("div");
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
}
