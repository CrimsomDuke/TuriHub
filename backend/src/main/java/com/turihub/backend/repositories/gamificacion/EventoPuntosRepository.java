package com.turihub.backend.repositories.gamificacion;

import com.turihub.backend.models.gamificacion.EventoPuntos;
import com.turihub.backend.models.gamificacion.TipoEventoPuntos;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface EventoPuntosRepository extends JpaRepository<EventoPuntos, Long> {

    boolean existsByUserIdAndTipoEventoAndReferenciaUnica(Long userId, TipoEventoPuntos tipoEvento, String referenciaUnica);

    Optional<EventoPuntos> findByUserIdAndTipoEventoAndReferenciaUnica(Long userId, TipoEventoPuntos tipoEvento, String referenciaUnica);

    long countByUserIdAndTipoEvento(Long userId, TipoEventoPuntos tipoEvento);

    java.util.List<EventoPuntos> findByUserIdOrderByFechaDesc(Long userId);
}
