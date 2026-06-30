package tarea4.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import tarea4.model.Actividad;

// repositorio de spring data jpa para entidad Actividad,
// esta interfaz es capaz de comunicarse directamente con la db
// para realizar operaciones de lectura, escritura, actualizacion
// y borrado
public interface ActividadRepository extends JpaRepository<Actividad, Integer> {

    // se define una consulta para buscar actividades por 
    // palabra clave, se busca por nombre, descripcion o nombre de comuna
    @Query("SELECT a FROM Actividad a JOIN a.miembro m JOIN m.comuna c " +
           "WHERE a.nombre LIKE %:q% OR a.descripcion LIKE %:q% OR c.nombre LIKE %:q%")
    List<Actividad> buscarPorPalabra(@Param("q") String q);
}
