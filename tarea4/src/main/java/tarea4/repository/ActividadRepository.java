package tarea4.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import tarea4.model.Actividad;

public interface ActividadRepository extends JpaRepository<Actividad, Integer> {

    @Query("SELECT a FROM Actividad a JOIN a.miembro m JOIN m.comuna c " +
           "WHERE a.nombre LIKE %:q% OR a.descripcion LIKE %:q% OR c.nombre LIKE %:q%")
    List<Actividad> buscarPorPalabra(@Param("q") String q);
}
