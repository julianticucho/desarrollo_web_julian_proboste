package tarea4.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import tarea4.model.Nota;

// repositorio de spring data jpa para entidad Nota,
// esta interfaz es capaz de comunicarse directamente con la db
// para realizar operaciones de lectura, escritura, actualizacion
// y borrado
public interface NotaRepository extends JpaRepository<Nota, Integer> {
    
    // query method: spring deduce que se quiere hacer
    // un filtrado por id de actividad
    List<Nota> findByActividadId(Integer actividadId);

    // se define una consulta para calcular el promedio 
    // de notas por actividad
    @Query("SELECT AVG(n.nota) FROM Nota n WHERE n.actividad.id = :actividadId")
    Double promedioPorActividad(@Param("actividadId") Integer actividadId);
}
