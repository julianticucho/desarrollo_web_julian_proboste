package tarea4.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tarea4.model.Miembro;

public interface MiembroRepository extends JpaRepository<Miembro, Integer> {
}
