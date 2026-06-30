package tarea4.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tarea4.model.Region;

public interface RegionRepository extends JpaRepository<Region, Integer> {
}
