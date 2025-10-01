package com.turihub.backend.repositories;

import com.turihub.backend.models.classifiers.TipoTurismo;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TipoTurismoRepository extends JpaRepository<TipoTurismo, String> {

}