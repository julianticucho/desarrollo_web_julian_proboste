package tarea4.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import tarea4.model.Comuna;

// repositorio de spring data jpa para entidad Comuna,
// esta interfaz es capaz de comunicarse directamente con la db
// para realizar operaciones de lectura, escritura, actualizacion
// y borrado
public interface ComunaRepository extends JpaRepository<Comuna, Integer> {
    
    // query method: spring deduce que se quiere hacer
    // un filtrado por id de region y ordenamiento por nombre
    List<Comuna> findByRegionIdOrderByNombre(Integer regionId);
}
