let timeoutId = null;
var actividadesCache = [];

document.addEventListener("DOMContentLoaded", function () {
    const input = document.getElementById("buscador");

    input.addEventListener("input", function () {
        clearTimeout(timeoutId);
        const q = this.value.trim();
        if (q.length < 3) {
            document.getElementById("resultados").innerHTML = "";
            return;
        }
        timeoutId = setTimeout(function () {
            buscar(q);
        }, 300);
    });
});

function buscar(q) {
    fetch("/api/actividades/buscar?q=" + encodeURIComponent(q))
        .then(function (r) { return r.json(); })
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

            document.querySelectorAll(".btn-evaluar").forEach(function (btn) {
                btn.addEventListener("click", function () {
                    var id = this.getAttribute("data-id");
                    mostrarSelectorNota(id);
                });
            });
        })
        .catch(function () {
            document.getElementById("resultados").innerHTML =
                '<p class="sin-resultados">Error al conectar con el servidor.</p>';
        });
}

function mostrarSelectorNota(actividadId) {
    var container = document.querySelector('.nota-cell[data-id="' + actividadId + '"]');
    if (!container) return;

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

    container.innerHTML = "";
    container.appendChild(selector);

    selector.querySelector(".btn-confirmar").addEventListener("click", function () {
        var select = selector.querySelector(".nota-select");
        var nota = parseInt(select.value, 10);
        if (!nota || nota < 1 || nota > 7) {
            alert("Debe seleccionar una nota entre 1 y 7.");
            return;
        }
        enviarNota(actividadId, nota, container);
    });

    selector.querySelector(".btn-cancelar").addEventListener("click", function () {
        var actividad = actividadesCache.find(function (a) { return a.id === actividadId; });
        container.innerHTML = actividad ? actividad.nota : "-";
    });
}

function enviarNota(actividadId, nota, container) {
    fetch("/api/actividades/" + actividadId + "/nota", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nota: nota })
    })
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

function highlight(texto, patron) {
    if (!texto || !patron) return texto || "";
    var regex = new RegExp("(" + patron.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi");
    return texto.replace(regex, "<mark>$1</mark>");
}

function escapeHtml(str) {
    var div = document.createElement("div");
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
}
