package com.turihub.backend.repositories.media;

import com.turihub.backend.models.media.PaqueteFoto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface PaqueteFotoRepository extends JpaRepository<PaqueteFoto, Long> {
    List<PaqueteFoto> findByPaqueteId(Long paqueteId);
    @Query("SELECT pf FROM PaqueteFoto pf WHERE pf.id IN :ids")
    List<PaqueteFoto> findByListIds(List<Long> ids);
}
