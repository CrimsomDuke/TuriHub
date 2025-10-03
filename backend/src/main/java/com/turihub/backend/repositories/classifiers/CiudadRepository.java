package com.turihub.backend.repositories.classifiers;

import com.turihub.backend.models.classifiers.Ciudad;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CiudadRepository extends JpaRepository<Ciudad, Long> {
    List<Ciudad> findByNombreLike(String nombre, Pageable pageable);
    long countByNombreLike(String nombre);
}
