package tarea4.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import tarea4.model.Comentario;

// repositorio de spring data jpa para entidad Comentario,
// esta interfaz es capaz de comunicarse directamente con la db
// para realizar operaciones de lectura, escritura, actualizacion
// y borrado
public interface ComentarioRepository extends JpaRepository<Comentario, Integer> {
    
    // query method: spring deduce que se quiere hacer
    // un filtrado por id de actividad y ordenamiento por fecha
    List<Comentario> findByActividadIdOrderByFechaAsc(Integer actividadId);
}
