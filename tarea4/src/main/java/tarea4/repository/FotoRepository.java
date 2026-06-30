package tarea4.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tarea4.model.Foto;

public interface FotoRepository extends JpaRepository<Foto, Integer> {
}
