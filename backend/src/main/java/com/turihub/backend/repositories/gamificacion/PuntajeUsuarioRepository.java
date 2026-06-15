package com.turihub.backend.repositories.gamificacion;

import com.turihub.backend.models.gamificacion.PuntajeUsuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface PuntajeUsuarioRepository extends JpaRepository<PuntajeUsuario, Long> {

    Optional<PuntajeUsuario> findByUserIdAndTemporadaId(Long userId, Long temporadaId);

    List<PuntajeUsuario> findByTemporadaIdOrderByPuntosTotalesDesc(Long temporadaId);

    @Query("SELECT COUNT(p) + 1 FROM PuntajeUsuario p WHERE p.temporadaId = :temporadaId AND p.puntosTotales > :puntos")
    int countByTemporadaIdAndPuntosTotalesGreaterThan(Long temporadaId, int puntos);
}
