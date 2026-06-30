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

@RestController
@RequestMapping("/api/actividades")
public class ActividadRestController {

    private final ActividadRepository actividadRepository;
    private final NotaRepository notaRepository;

    public ActividadRestController(ActividadRepository actividadRepository, NotaRepository notaRepository) {
        this.actividadRepository = actividadRepository;
        this.notaRepository = notaRepository;
    }

    @GetMapping("/buscar")
    public List<ActividadDTO> buscar(@RequestParam String q) {
        List<Actividad> actividades = actividadRepository.buscarPorPalabra(q);
        return actividades.stream().map(this::toDTO).toList();
    }

    @PostMapping("/{id}/nota")
    public ResponseEntity<NotaResponse> agregarNota(@PathVariable Integer id, @RequestBody NotaRequest request) {
        if (request.getNota() == null || request.getNota() < 1 || request.getNota() > 7) {
            return ResponseEntity.badRequest().body(NotaResponse.error("La nota debe ser un entero entre 1 y 7"));
        }
        if (!actividadRepository.existsById(id)) {
            return ResponseEntity.badRequest().body(NotaResponse.error("La actividad no existe"));
        }

        Nota nota = new Nota();
        Actividad actividad = new Actividad();
        actividad.setId(id);
        nota.setActividad(actividad);
        nota.setNota(request.getNota());
        notaRepository.save(nota);

        Double promedio = notaRepository.promedioPorActividad(id);
        String notaStr = promedio != null ? String.format("%.1f", promedio) : "-";
        return ResponseEntity.ok(NotaResponse.ok(notaStr));
    }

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
