package tarea4.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tarea4.model.Region;

// repositorio de spring data jpa para entidad Region,
// esta interfaz es capaz de comunicarse directamente con la db
// para realizar operaciones de lectura, escritura, actualizacion
// y borrado
public interface RegionRepository extends JpaRepository<Region, Integer> {
}
