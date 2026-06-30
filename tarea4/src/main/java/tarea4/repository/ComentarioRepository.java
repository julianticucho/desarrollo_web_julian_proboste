package tarea4.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import tarea4.model.Comentario;

public interface ComentarioRepository extends JpaRepository<Comentario, Integer> {
    List<Comentario> findByActividadIdOrderByFechaAsc(Integer actividadId);
}
