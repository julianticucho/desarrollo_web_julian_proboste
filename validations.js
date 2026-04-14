document.addEventListener("DOMContentLoaded", function () {
  const form = document.querySelector("form");
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    console.log("Form submitted");
    const errors = validateForm();
    const errorContainer = document.getElementById("error-container");

    if (errors.length === 0) {
      errorContainer.style.display = "none";
      alert("¡Registro exitoso!");
      cleanForm();
    } else {
      console.log("Form is invalid");
      const errorHTML = `
        <h3>Por favor, corrige los siguientes errores:</h3>
        <ul>
          ${errors.map((error, index) => `<li>${index + 1}. ${error}</li>`).join("")}
        </ul>
      `;
      errorContainer.innerHTML = errorHTML;
      errorContainer.style.display = "block";
      errorContainer.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});

function validateForm() {
  const errors = [];

  const nameResult = validateMemberName();
  if (!nameResult.isValid) errors.push(nameResult.error);

  const emailResult = validateMemberEmail();
  if (!emailResult.isValid) errors.push(emailResult.error);

  const phoneResult = validateMemberCellphone();
  if (!phoneResult.isValid) errors.push(phoneResult.error);

  const typeResult = validateMemberType();
  if (!typeResult.isValid) errors.push(typeResult.error);

  const activityNameResult = validateActivityName();
  if (!activityNameResult.isValid) errors.push(activityNameResult.error);

  const activityTypeResult = validateActivityType();
  if (!activityTypeResult.isValid) errors.push(activityTypeResult.error);

  const descriptionResult = validateActivityDescription();
  if (!descriptionResult.isValid) errors.push(descriptionResult.error);

  const timeResult = validateActivityTime();
  if (!timeResult.isValid) errors.push(timeResult.error);

  const filesResult = validateActivityFiles();
  if (!filesResult.isValid) errors.push(filesResult.error);

  const urlResult = validateActivityURL();
  if (!urlResult.isValid) errors.push(urlResult.error);

  return errors;
}

function validateMemberName() {
  const nameInput = document.getElementById("nombre");
  const name = nameInput.value.trim();
  if (name === "") {
    return { isValid: false, error: "El nombre es obligatorio" };
  }
  if (name.length < 3) {
    return {
      isValid: false,
      error: "El nombre debe tener al menos 3 caracteres",
    };
  }
  const soloLetras = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
  if (!soloLetras.test(name)) {
    return {
      isValid: false,
      error: "El nombre solo puede contener letras y espacios",
    };
  }
  return { isValid: true, error: null };
}

function validateMemberEmail() {
  const emailInput = document.getElementById("email");
  const email = emailInput.value.trim();
  if (email === "") {
    return { isValid: false, error: "El email es obligatorio" };
  }
  if (!email.includes("@")) {
    return { isValid: false, error: "El email debe contener @" };
  }
  const partes = email.split("@");
  if (partes.length !== 2 || !partes[1].includes(".")) {
    return {
      isValid: false,
      error: "El email debe tener un dominio válido (ej: gmail.com)",
    };
  }
  return { isValid: true, error: null };
}

function validateMemberCellphone() {
  const phoneInput = document.getElementById("telefono");
  const phone = phoneInput.value.trim();
  if (phone === "") {
    return { isValid: false, error: "El teléfono es obligatorio" };
  }
  const soloNumeros = /^[0-9\s+]+$/;
  if (!soloNumeros.test(phone)) {
    return { isValid: false, error: "El teléfono solo puede contener números" };
  }
  const sinEspacios = phone.replace(/\s/g, "");
  if (sinEspacios.startsWith("9") && sinEspacios.length === 9) {
    return { isValid: true, error: null };
  }
  if (sinEspacios.startsWith("+569") && sinEspacios.length === 12) {
    return { isValid: true, error: null };
  }
  return {
    isValid: false,
    error:
      "El teléfono debe tener formato chileno (ej: 9 1234 5678 o +56 9 1234 5678)",
  };
}

function validateMemberType() {
  const tipoSeleccionado = document.querySelector('input[name="tipo"]:checked');
  if (!tipoSeleccionado) {
    return { isValid: false, error: "Debe seleccionar un tipo de miembro" };
  }
  return { isValid: true, error: null };
}

function validateActivityName() {
  const activityInput = document.getElementById("nombre_act");
  const activityName = activityInput.value.trim();
  if (activityName === "") {
    return {
      isValid: false,
      error: "El nombre de la actividad es obligatorio",
    };
  }
  if (activityName.length < 3) {
    return {
      isValid: false,
      error: "El nombre de la actividad debe tener al menos 3 caracteres",
    };
  }
  return { isValid: true, error: null };
}

function validateActivityType() {
  const tipoActividadSeleccionado = document.querySelector(
    'input[name="tipo_actividad"]:checked',
  );
  if (!tipoActividadSeleccionado) {
    return { isValid: false, error: "Debe seleccionar un tipo de actividad" };
  }
  return { isValid: true, error: null };
}

function validateActivityDescription() {
  const descriptionInput = document.getElementById("descripcion");
  const description = descriptionInput.value.trim();
  if (description === "") {
    return { isValid: true, error: null };
  }
  if (description.length < 10) {
    return {
      isValid: false,
      error: "La descripción debe tener al menos 10 caracteres",
    };
  }
  return { isValid: true, error: null };
}

function validateActivityTime() {
  const horariosInput = document.getElementById("horarios");
  const horarios = horariosInput.value.trim();
  if (horarios === "") {
    return { isValid: false, error: "Los días/horarios son obligatorios" };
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
    return {
      isValid: false,
      error: "Debe incluir un día de la semana (ej: Lunes)",
    };
  }
  const tieneHora = /\d{1,2}:\d{2}/.test(horarios);
  if (!tieneHora) {
    return {
      isValid: false,
      error: "Debe incluir formato de hora (ej: 18:00)",
    };
  }
  return { isValid: true, error: null };
}

function validateActivityFiles() {
  const filesInput = document.getElementById("fotos");
  if (filesInput.files.length === 0) {
    return {
      isValid: false,
      error: "Debe seleccionar al menos una foto o video",
    };
  }
  return { isValid: true, error: null };
}

function validateActivityURL() {
  const urlInput = document.getElementById("enlace");
  const url = urlInput.value.trim();
  if (url === "") {
    return { isValid: false, error: "El enlace es obligatorio" };
  }
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    return {
      isValid: false,
      error: "El enlace debe empezar con http:// o https://",
    };
  }
  if (!url.includes(".")) {
    return { isValid: false, error: "El enlace debe ser una URL válida" };
  }
  return { isValid: true, error: null };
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
}
