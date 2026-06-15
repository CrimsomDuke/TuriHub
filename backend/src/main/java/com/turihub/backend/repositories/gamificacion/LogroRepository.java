package com.turihub.backend.repositories.gamificacion;

import com.turihub.backend.models.gamificacion.Logro;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LogroRepository extends JpaRepository<Logro, Long> {

    Optional<Logro> findByCodigo(String codigo);
}
