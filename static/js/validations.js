document.addEventListener("DOMContentLoaded", function () {
  const form = document.querySelector("form");
  
  // cargar comunas 
  const regionSelect = document.getElementById("region");
  const comunaSelect = document.getElementById("comuna");
  
  if (regionSelect) {
    regionSelect.addEventListener("change", function() {
      const regionId = this.value;
      
      if (!regionId) {
        comunaSelect.innerHTML = '<option value="">Primero selecciona una región</option>';
        comunaSelect.disabled = true;
        return;
      }
      
      fetch(`/api/comunas/${regionId}`)
        .then(response => response.json())
        .then(data => {
          comunaSelect.innerHTML = '<option value="">Selecciona una comuna</option>';
          data.forEach(comuna => {
            const option = document.createElement("option");
            option.value = comuna.id;
            option.textContent = comuna.nombre;
            comunaSelect.appendChild(option);
          });
          comunaSelect.disabled = false;
        })
        .catch(error => console.error("Error:", error));
    });
  }
  
  // al hacer submit del formulario
  form.addEventListener("submit", function (event) {
    const errors = validateForm();
    const errorContainer = document.getElementById("error-container");
 
    if (errors.length > 0) {
      // evitar envío si hay errores de validación
      event.preventDefault();
      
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
    // si no hay errores (errors.length === 0)
    // el formulario se envía normalmente al servidor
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

  const regionResult = validateMemberRegion();
  if (!regionResult.isValid) errors.push(regionResult.error);

  const comunaResult = validateMemberComuna();
  if (!comunaResult.isValid) errors.push(comunaResult.error);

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

function validateActivityTime() {
  const dia = document.getElementById("dia").value;
  const horaInicio = document.getElementById("hora_inicio").value;
  const duracion = document.getElementById("duracion").value;
  
  if (!dia) {
    return { isValid: false, error: "Debe seleccionar un día" };
  }
  if (!horaInicio) {
    return { isValid: false, error: "Debe ingresar hora de inicio" };
  }
  if (!duracion) {
    return { isValid: false, error: "Debe ingresar duración" };
  }
  return { isValid: true, error: null };
}

function validateActivityType() {
  const tipoActividadSeleccionado = document.getElementById("tipo_actividad");
  if (!tipoActividadSeleccionado.value) {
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

function validateMemberRegion() {
  const regionSelect = document.getElementById("region");
  if (!regionSelect || !regionSelect.value) {
    return { isValid: false, error: "Debe seleccionar una región" };
  }
  return { isValid: true, error: null };
}

function validateMemberComuna() {
  const comunaSelect = document.getElementById("comuna");
  if (!comunaSelect || !comunaSelect.value) {
    return { isValid: false, error: "Debe seleccionar una comuna" };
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

