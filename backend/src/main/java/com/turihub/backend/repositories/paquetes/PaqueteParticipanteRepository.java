package com.turihub.backend.repositories.paquetes;

import com.turihub.backend.models.paquetes.PaqueteParticipante;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface PaqueteParticipanteRepository extends JpaRepository<PaqueteParticipante, Long> {

    List<PaqueteParticipante> findByPaqueteId(Long paqueteId);

    @Query("SELECT COUNT(p) FROM PaqueteParticipante p WHERE p.paqueteId = :paqueteId")
    int countByPaqueteId(Long paqueteId);

    @Query("SELECT COUNT(p) FROM PaqueteParticipante p WHERE p.encargadoGrupoId = :userId AND p.paquete.localizacion.ciudadId = :ciudadId")
    long countByEncargadoAndCiudadId(@Param("userId") Long userId, @Param("ciudadId") Long ciudadId);

    @Query("SELECT COUNT(p) FROM PaqueteParticipante p WHERE p.encargadoGrupoId = :userId AND p.paquete.tipoTurismoNombre = :tipoTurismo")
    long countByEncargadoAndTipoTurismo(@Param("userId") Long userId, @Param("tipoTurismo") String tipoTurismo);

    @Query("SELECT p.paqueteId, COUNT(p) FROM PaqueteParticipante p GROUP BY p.paqueteId")
    List<Object[]> countGroupedByPaquete();

    @Query("SELECT p.paqueteId, COUNT(p) FROM PaqueteParticipante p WHERE p.fechaRegistro >= :desde GROUP BY p.paqueteId")
    List<Object[]> countRecentGroupedByPaquete(@Param("desde") LocalDateTime desde);
}
