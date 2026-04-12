document.addEventListener("DOMContentLoaded", function () {
  const form = document.querySelector("form");
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    console.log("Form submitted");
    if (validateForm()) {
      console.log("Form is valid");
      alert("¡Registro exitoso!");
    } else {
      console.log("Form is invalid");
      alert("Por favor, completa todos los campos obligatorios correctamente");
    }
  });
});

function validateForm() {
  let isValid = true;

  isValid = validateMemberName() && isValid;
  isValid = validateMemberEmail() && isValid;
  isValid = validateMemberCellphone() && isValid;
  isValid = validateMemberType() && isValid;

  isValid = validateActivityName() && isValid;
  isValid = validateActivityType() && isValid;
  isValid = validateActivityDescription() && isValid;
  isValid = validateActivityTime() && isValid;
  isValid = validateActivityFiles() && isValid;
  isValid = validateActivityURL() && isValid;

  return isValid;
}

function validateMemberName() {
  const nameInput = document.getElementById("nombre");
  const name = nameInput.value.trim();
  if (name === "") {
    console.log("El nombre está vacío");
    return false;
  }
  if (name.length < 3) {
    console.log("El nombre debe tener al menos 3 caracteres");
    return false;
  }
  const soloLetras = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
  if (!soloLetras.test(name)) {
    console.log("El nombre solo puede contener letras y espacios");
    return false;
  }
  console.log("Nombre válido:", name);
  return true;
}

function validateMemberEmail() {
  const emailInput = document.getElementById("email");
  const email = emailInput.value.trim();
  if (email === "") {
    console.log("El email está vacío");
    return false;
  }
  if (!email.includes("@")) {
    console.log("El email debe tener @");
    return false;
  }
  const partes = email.split("@");
  if (partes.length !== 2 || !partes[1].includes(".")) {
    console.log("El email debe tener dominio (ej: gmail.com)");
    return false;
  }
  console.log("Email válido:", email);
  return true;
}

function validateMemberCellphone() {
  const phoneInput = document.getElementById("telefono");
  const phone = phoneInput.value.trim();
  if (phone === "") {
    console.log("El teléfono está vacío");
    return false;
  }
  const soloNumeros = /^[0-9\s]+$/;
  if (!soloNumeros.test(phone)) {
    console.log("El teléfono solo puede contener números");
    return false;
  }
  const sinEspacios = phone.replace(/\s/g, "");
  if (sinEspacios.startsWith("9") && sinEspacios.length === 9) {
    console.log("Teléfono válido (formato corto):", phone);
    return true;
  }
  if (sinEspacios.startsWith("+569") && sinEspacios.length === 12) {
    console.log("Teléfono válido (formato completo):", phone);
    return true;
  }
  console.log(
    "El teléfono debe tener formato chileno (ej: 9 1234 5678 o +56 9 1234 5678)",
  );
  return false;
}

function validateMemberType() {
  const tipoSeleccionado = document.querySelector('input[name="tipo"]:checked');
  if (!tipoSeleccionado) {
    console.log("Debe seleccionar un tipo de miembro");
    return false;
  }
  console.log("Tipo válido:", tipoSeleccionado.value);
  return true;
}

function validateActivityName() {
  const activityInput = document.getElementById("nombre_act");
  const activityName = activityInput.value.trim();
  if (activityName === "") {
    console.log("El nombre de la actividad está vacío");
    return false;
  }
  if (activityName.length < 3) {
    console.log("El nombre de la actividad debe tener al menos 3 caracteres");
    return false;
  }
  console.log("Nombre de actividad válido:", activityName);
  return true;
}

function validateActivityType() {
  const tipoActividadSeleccionado = document.querySelector(
    'input[name="tipo_actividad"]:checked',
  );
  if (!tipoActividadSeleccionado) {
    console.log("Debe seleccionar un tipo de actividad");
    return false;
  }
  console.log("Tipo de actividad válido:", tipoActividadSeleccionado.value);
  return true;
}

function validateActivityDescription() {
  const descriptionInput = document.getElementById("descripcion");
  const description = descriptionInput.value.trim();
  if (description === "") {
    console.log("La descripción está vacía - ok");
    return true;
  }
  if (description.length < 10) {
    console.log("La descripción debe tener al menos 10 caracteres");
    return false;
  }
  console.log("Descripción válida:", description);
  return true;
}

function validateActivityTime() {
  const horariosInput = document.getElementById("horarios");
  const horarios = horariosInput.value.trim();
  if (horarios === "") {
    console.log("Los horarios están vacíos");
    return false;
  }
  const dias = [
    "lunes",
    "martes",
    "miércoles",
    "jueves",
    "viernes",
    "sábado",
    "domingo",
  ];
  const tieneDia = dias.some((dia) => horarios.toLowerCase().includes(dia));
  if (!tieneDia) {
    console.log("Debe incluir un día de la semana");
    return false;
  }
  const tieneHora = /\d{1,2}:\d{2}/.test(horarios);
  if (!tieneHora) {
    console.log("Debe incluir formato de hora (ej: 18:00)");
    return false;
  }
  console.log("Horarios válidos:", horarios);
  return true;
}

function validateActivityFiles() {
  const filesInput = document.getElementById("fotos");
  if (filesInput.files.length === 0) {
    console.log("Debe seleccionar al menos una foto o video");
    return false;
  }
  console.log(
    "Archivos válidos:",
    filesInput.files.length,
    "archivos seleccionados",
  );
  return true;
}

function validateActivityURL() {
  const urlInput = document.getElementById("enlace");
  const url = urlInput.value.trim();
  if (url === "") {
    console.log("El enlace está vacío");
    return false;
  }
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    console.log("El enlace debe empezar con http:// o https://");
    return false;
  }
  if (!url.includes(".")) {
    console.log("El enlace debe ser una URL válida");
    return false;
  }
  console.log("URL válida:", url);
  return true;
}

function cleanForm() {
  document.getElementById("nombre").value = "";
  document.getElementById("email").value = "";
  document.getElementById("telefono").value = "";
  document.getElementById("nombre_act").value = "";
  document.getElementById("descripcion").value = "";
  document.getElementById("horarios").value = "";
  document.getElementById("fotos").value = "";
  document.getElementById("enlace").value = "";
  document.querySelectorAll('input[name="tipo"]').forEach((input) => {
    input.checked = false;
  });
  document.querySelectorAll('input[name="tipo_actividad"]').forEach((input) => {
    input.checked = false;
  });
  console.log("Formulario limpiado");
}
