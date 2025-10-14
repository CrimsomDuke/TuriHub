package com.turihub.backend.repositories.classifiers;

import com.turihub.backend.models.classifiers.EstadoPaquete;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository("EstadoPaqueteRepository")
public interface EstadoPaqueteRepository extends JpaRepository<EstadoPaquete, String> {
}

