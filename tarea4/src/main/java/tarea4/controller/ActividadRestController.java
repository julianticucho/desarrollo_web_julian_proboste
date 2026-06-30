package tarea4.controller;

import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tarea4.dto.ActividadDTO;
import tarea4.dto.NotaRequest;
import tarea4.dto.NotaResponse;
import tarea4.model.Actividad;
import tarea4.model.Nota;
import tarea4.repository.ActividadRepository;
import tarea4.repository.NotaRepository;

// el controlador rest se encarga de recibir las peticiones
// HTTP que hacen los usuarios, procesar la info usando los
// repositorios y devolver una respuesta JSON
@RestController
@RequestMapping("/api/actividades")
public class ActividadRestController {

    // los dos repositorios que se utilizan en el controlador
    // son los de Actividad y de Nota, se lo pasamos al constructor
    private final ActividadRepository actividadRepository;
    private final NotaRepository notaRepository;
    public ActividadRestController(ActividadRepository actividadRepository, NotaRepository notaRepository) {
        this.actividadRepository = actividadRepository;
        this.notaRepository = notaRepository;
    }

    // se define un endpoint GET para buscar actividades por 
    // palabra clave, se usa el repositorio de actividad, y convierte
    // la lista de entidades reales en una lista de objetos de 
    // transferencia de datos ActividadDTO, esto oculta datos innecesarios
    @GetMapping("/buscar")
    public List<ActividadDTO> buscar(@RequestParam String q) {
        List<Actividad> actividades = actividadRepository.buscarPorPalabra(q);
        return actividades.stream().map(this::toDTO).toList();
    }

    // se define un endpoint POST para recibir una nueva nota desde
    // el cliente, validarla, asociarla a una actividad y devolver el 
    // promedio actualizado
    @PostMapping("/{id}/nota")
    public ResponseEntity<NotaResponse> agregarNota(@PathVariable Integer id, @RequestBody NotaRequest request) {
        
        // se revisa si la nota viene vacia, o si es menor
        // que 1 o mayor que 7, si no cumple se responde con
        // un HTTP 400 enviando el DTO de error
        if (request.getNota() == null || request.getNota() < 1 || request.getNota() > 7) {
            return ResponseEntity.badRequest().body(NotaResponse.error("La nota debe ser un entero entre 1 y 7"));
        }
        if (!actividadRepository.existsById(id)) {
            return ResponseEntity.badRequest().body(NotaResponse.error("La actividad no existe"));
        }

        // se crea un objeto vacio de Actividad y se le inyecta el id
        // tambien se crea un objeto Nota y se le inyecta a la actividad
        // la nota se guarda con notaRepository.save(nota)
        Nota nota = new Nota();
        Actividad actividad = new Actividad();
        actividad.setId(id);
        nota.setActividad(actividad);
        nota.setNota(request.getNota());
        notaRepository.save(nota);

        // justo despues de guardar la nota, se le pide al repositorio
        // que calcule el promedio actualizado de esa actividad, 
        // luego se responde con un HTTP 200 y el DTO de respuesta
        Double promedio = notaRepository.promedioPorActividad(id);
        String notaStr = promedio != null ? String.format("%.1f", promedio) : "-";
        return ResponseEntity.ok(NotaResponse.ok(notaStr));
    }

    // método auxiliar toDTO para convertir Actividad a 
    // ActividadDTO
    private ActividadDTO toDTO(Actividad a) {
        ActividadDTO dto = new ActividadDTO();
        dto.setId(a.getId());
        dto.setNombreActividad(a.getNombre());
        dto.setDescripcion(a.getDescripcion());
        dto.setDia(a.getDia());
        dto.setTipo(a.getTipo());
        dto.setNombreMiembro(a.getMiembro().getNombre());
        dto.setComuna(a.getMiembro().getComuna().getNombre());

        Double promedio = notaRepository.promedioPorActividad(a.getId());
        dto.setNota(promedio != null ? String.format("%.1f", promedio) : "-");
        return dto;
    }
}
