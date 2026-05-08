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

// se crea una función para agregar un actividad
let contadorActividades = 1;
function agregarActividad() {
  const container = document.getElementById("actividades-container");
  const primeraActividad = container.querySelector(".actividad-item");
  const nuevaActividad = primeraActividad.cloneNode(true);
  
  const inputs = nuevaActividad.querySelectorAll("input, select, textarea");
  inputs.forEach(input => {
    if (input.type !== "button") {
      input.value = "";
    }
  });
  
  contadorActividades++;
  const nuevoIndex = contadorActividades - 1;
  nuevaActividad.setAttribute("data-index", nuevoIndex);
  const titulo = nuevaActividad.querySelector("h3");
  titulo.textContent = `Actividad ${contadorActividades}`;
  
  const fotosInput = nuevaActividad.querySelector(".fotos_act");
  fotosInput.name = `fotos_act_${nuevoIndex}[]`;
  
  const btnEliminar = nuevaActividad.querySelector(".btn-eliminar");
  btnEliminar.style.display = "inline-block";
  
  container.appendChild(nuevaActividad);
}

// se crea una función para eliminar una actividad
function eliminarActividad(button) {
  const actividad = button.closest(".actividad-item");
  const container = document.getElementById("actividades-container");
  
  if (container.querySelectorAll(".actividad-item").length <= 1) {
    alert("Debe mantener al menos una actividad");
    return;
  }
  
  actividad.remove();
  
  const actividades = container.querySelectorAll(".actividad-item");
  actividades.forEach((act, index) => {
    act.setAttribute("data-index", index);
    const titulo = act.querySelector("h3");
    titulo.textContent = `Actividad ${index + 1}`;
    
    const fotosInput = act.querySelector(".fotos_act");
    fotosInput.name = `fotos_act_${index}[]`;
  });
  
  contadorActividades = actividades.length;
}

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

  const activitiesResult = validateAllActivities();
  if (!activitiesResult.isValid) {
    activitiesResult.errors.forEach(err => errors.push(err));
  }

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

function validateAllActivities() {
  const actividades = document.querySelectorAll(".actividad-item");
  const errores = [];
  let isValid = true;
  
  actividades.forEach((actividad, index) => {
    const numActividad = index + 1;
    
    // validar nombre
    const nombreInput = actividad.querySelector(".nombre_act");
    const nombre = nombreInput.value.trim();
    if (nombre === "") {
      errores.push(`Actividad ${numActividad}: El nombre es obligatorio`);
      isValid = false;
    } else if (nombre.length < 3) {
      errores.push(`Actividad ${numActividad}: El nombre debe tener al menos 3 caracteres`);
      isValid = false;
    }
    
    // validar tipo
    const tipoInput = actividad.querySelector(".tipo_actividad");
    if (!tipoInput.value) {
      errores.push(`Actividad ${numActividad}: Debe seleccionar un tipo de actividad`);
      isValid = false;
    }
    
    // validar día
    const diaInput = actividad.querySelector(".dia");
    if (!diaInput.value) {
      errores.push(`Actividad ${numActividad}: Debe seleccionar un día`);
      isValid = false;
    }
    
    // validar hora inicio
    const horaInput = actividad.querySelector(".hora_inicio");
    if (!horaInput.value) {
      errores.push(`Actividad ${numActividad}: Debe ingresar hora de inicio`);
      isValid = false;
    }
    
    // validar duración
    const duracionInput = actividad.querySelector(".duracion");
    const duracion = duracionInput.value.trim();
    if (duracion === "") {
      errores.push(`Actividad ${numActividad}: Debe ingresar duración`);
      isValid = false;
    }
    
    // validar descripción (opcional, mínimo 10 caracteres si se ingresa)
    const descInput = actividad.querySelector(".descripcion");
    const descripcion = descInput.value.trim();
    if (descripcion !== "" && descripcion.length < 10) {
      errores.push(`Actividad ${numActividad}: La descripción debe tener al menos 10 caracteres`);
      isValid = false;
    }
    
    // validar fotos - al menos una por actividad
    const fotosInput = actividad.querySelector(".fotos_act");
    if (!fotosInput.files || fotosInput.files.length === 0) {
      errores.push(`Actividad ${numActividad}: Debe seleccionar al menos una foto o video`);
      isValid = false;
    }
  });
  
  return { isValid: isValid, errors: errores };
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



