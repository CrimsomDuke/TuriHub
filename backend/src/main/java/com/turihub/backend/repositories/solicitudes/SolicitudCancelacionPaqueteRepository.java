package com.turihub.backend.repositories.solicitudes;

import com.turihub.backend.models.paquetes.Paquete;
import com.turihub.backend.models.solicitudes.SolicitudCancelacionPaquete;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface SolicitudCancelacionPaqueteRepository extends JpaRepository<SolicitudCancelacionPaquete, Long> {
    @Query("""
        SELECT p FROM SolicitudCancelacionPaquete p
    """)
    List<SolicitudCancelacionPaquete> findAllPaged(Pageable pageable);

    @Query("""
        SELECT COUNT(p) FROM Paquete p
    """)
    long countAll();
}
