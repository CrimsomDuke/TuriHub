package com.turihub.backend.repositories.gamificacion;

import com.turihub.backend.models.gamificacion.Temporada;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TemporadaRepository extends JpaRepository<Temporada, Long> {

    Optional<Temporada> findByActivaTrue();

    List<Temporada> findAllByOrderByFechaInicioDesc();
}
