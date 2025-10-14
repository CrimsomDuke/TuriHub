package com.turihub.backend.repositories.paquetes;

import com.turihub.backend.models.paquetes.PaqueteParticipante;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface PaqueteParticipanteRepository extends JpaRepository<PaqueteParticipante, Long> {

    List<PaqueteParticipante> findByPaqueteId(Long paqueteId);

    @Query("SELECT COUNT(p) FROM PaqueteParticipante p WHERE p.paqueteId = :paqueteId")
    int countByPaqueteId(Long paqueteId);
}
