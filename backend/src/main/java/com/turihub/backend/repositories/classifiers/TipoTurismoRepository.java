package com.turihub.backend.repositories.classifiers;

import com.turihub.backend.models.classifiers.TipoTurismo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository("TipoTurismoRepository")
public interface TipoTurismoRepository extends JpaRepository<TipoTurismo, String> {

}